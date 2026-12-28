// Rebuilds src/data/filamentCatalog.json. Run by hand; the app never uses the network.
// Sources: Open Filament Database (MIT, docs/third-party), voolt3d-colors.json and
// sunlu-rainbow-colors.json.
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

const MAX_COLORS = 4;
const MULTICOLOR_LINE = /dual|tri-|four|magic|mystic|candy/i;
// Used when the source names the colors of a spool but gives only their average.
const NAMED_COLORS = {
  black: '#1A1A1A',
  blue: '#1F5FD0',
  bronze: '#8C5A2B',
  copper: '#B8693D',
  cyan: '#25B7D3',
  gold: '#D4A514',
  gray: '#8E9297',
  green: '#1FA25A',
  orange: '#F5761A',
  pink: '#F07FB0',
  purple: '#7A3FC4',
  red: '#D7202E',
  silver: '#BFC3C8',
  white: '#F5F5F5',
  yellow: '#F7D21E',
};

function namedColors(name) {
  const words = name
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean);
  const hexes = words.map((word) => NAMED_COLORS[word]);
  if (hexes.length < 2 || hexes.length > MAX_COLORS) return null;
  return hexes.every(Boolean) ? hexes : null;
}

// At most four colors, evenly picked along the spool.
function limitColors(hexes) {
  const unique = [...new Set(hexes.map((hex) => hex.toUpperCase()))];
  if (unique.length <= MAX_COLORS) return unique;
  return Array.from(
    { length: MAX_COLORS },
    (_, i) => unique[Math.round((i * (unique.length - 1)) / (MAX_COLORS - 1))],
  );
}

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
  const { source: _sunluSource, ...sunlu } = require('./sunlu-rainbow-colors.json');
  const { source: _vooltSource, ...voolt } = require('./voolt3d-colors.json');
  const measured = (brand, lines) =>
    Object.entries(lines).map(([line, colors]) => ({
      brand,
      material: line.startsWith('PETG') ? 'PETG' : 'PLA',
      line,
      isApproximate: true,
      colors,
    }));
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
        named: {},
      });
    }
  }
  for (const variant of variants) {
    const group = groups.get(variant.filament_id);
    if (!group) continue;
    if (group.brand === 'SUNLU' && group.line in sunlu) continue;
    const name = variant.name.trim();
    if (variant.color_hexes) {
      const hexes = limitColors(JSON.parse(variant.color_hexes));
      group.colors[name] = hexes.length === 1 ? hexes[0] : hexes;
      continue;
    }
    // A single value for a rainbow spool is an average that looks like none of it.
    if (/rainbow/i.test(`${group.line} ${name}`)) continue;
    if (!/^#[0-9A-F]{6}$/i.test(variant.color_hex)) continue;
    const named = MULTICOLOR_LINE.test(group.line) ? namedColors(name) : null;
    if (named) group.named[name] = named;
    else group.colors[name] = variant.color_hex.toUpperCase();
  }

  const catalog = [
    ...[...groups.values()].flatMap(({ named, ...group }) => [
      group,
      { ...group, isApproximate: true, colors: named },
    ]),
    ...measured('SUNLU', sunlu),
    ...measured('Voolt3D', voolt),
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
