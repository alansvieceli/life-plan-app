// Rebuilds src/data/filamentCatalog.json. Run by hand; the app never uses the network.
// Sources: Open Filament Database (MIT, docs/third-party) and voolt3d-colors.json.
const fs = require('node:fs');
const path = require('node:path');

const CSV_BASE = 'https://api.openfilamentdatabase.org/csv';
const BRANDS = {
  '3D Fila': '3D Fila',
  'Bambu Lab': 'Bambu Lab',
  Cliever: 'Cliever',
  Creality: 'Creality',
  ELEGOO: 'ELEGOO',
  'eSUN 3D': 'eSUN',
  SUNLU: 'SUNLU',
};
const MATERIALS = ['PLA', 'PETG'];
const OUTPUT = path.join(__dirname, '..', 'src', 'data', 'filamentCatalog.json');

function parseCsv(text) {
  const rows = [[]];
  let field = '';
  let isQuoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (isQuoted) {
      if (char !== '"') field += char;
      else if (text[i + 1] === '"') field += text[++i];
      else isQuoted = false;
    } else if (char === '"') isQuoted = true;
    else if (char === ',' || char === '\n') {
      rows[rows.length - 1].push(field.replace(/\r$/, ''));
      field = '';
      if (char === '\n') rows.push([]);
    } else field += char;
  }
  const [header, ...body] = rows.filter((row) => row.length > 1);
  return body.map((row) => Object.fromEntries(header.map((key, i) => [key, row[i]])));
}

async function fetchCsv(name) {
  const response = await fetch(`${CSV_BASE}/${name}.csv`);
  if (!response.ok) throw new Error(`${name}.csv: HTTP ${response.status}`);
  return parseCsv(await response.text());
}

async function main() {
  const [brands, filaments, variants] = await Promise.all(
    ['brands', 'filaments', 'variants'].map(fetchCsv),
  );
  const groups = new Map();
  for (const [sourceName, brand] of Object.entries(BRANDS)) {
    const source = brands.find((item) => item.name === sourceName);
    if (!source) throw new Error(`Brand not found: ${sourceName}`);
    for (const filament of filaments) {
      if (filament.brand_id !== source.id) continue;
      if (!MATERIALS.includes(filament.material)) continue;
      groups.set(filament.id, {
        brand,
        material: filament.material,
        line: filament.name,
        colors: {},
      });
    }
  }
  for (const variant of variants) {
    const group = groups.get(variant.filament_id);
    // Multicolor spools have no single swatch.
    if (!group || variant.color_hexes) continue;
    if (!/^#[0-9A-F]{6}$/i.test(variant.color_hex)) continue;
    group.colors[variant.name.trim()] = variant.color_hex.toUpperCase();
  }

  const voolt = require('./voolt3d-colors.json');
  const catalog = [
    ...groups.values(),
    ...MATERIALS.map((material) => ({
      brand: 'Voolt3D',
      material,
      line: material,
      isApproximate: true,
      colors: voolt[material],
    })),
  ].filter((group) => Object.keys(group.colors).length > 0);
  catalog.sort((a, b) =>
    `${a.brand}|${a.material}|${a.line}`.localeCompare(
      `${b.brand}|${b.material}|${b.line}`,
    ),
  );
  fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
  fs.writeFileSync(OUTPUT, `${JSON.stringify(catalog, null, 2)}\n`);
  const total = catalog.reduce((sum, g) => sum + Object.keys(g.colors).length, 0);
  console.log(`${catalog.length} lines, ${total} colors`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
