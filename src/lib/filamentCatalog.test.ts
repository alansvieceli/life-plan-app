import { hasCatalogColors, searchCatalog } from './filamentCatalog';

const names = (brand: string, type: string, query: string) =>
  searchCatalog(brand, type, query).map((color) => color.name);

describe('searchCatalog', () => {
  it('finds a Voolt3D color and marks it as approximate', () => {
    const [first] = searchCatalog('Voolt3D', 'PLA', 'azul velvet');
    expect(first).toMatchObject({ name: 'Azul Velvet', isApproximate: true });
  });

  it('ignores case and accents', () => {
    expect(names('voolt3d', 'pla', 'ALUMINIO')).toEqual(['Alumínio V-Silk']);
    expect(names('Voolt3D', 'PLA', 'bebê')).toEqual(names('Voolt3D', 'PLA', 'bebe'));
  });

  it('finds a color by the middle of its name', () => {
    expect(names('Voolt3D', 'PLA', 'mínio')).toEqual(['Alumínio V-Silk']);
    expect(names('Voolt3D', 'PLA', 'za')).toContain('Cinza Claro');
  });

  it('lists names that begin with the query before the others', () => {
    const found = names('Voolt3D', 'PLA', 'la');
    expect(found[0]).toBe('Laranja');
    expect(found.indexOf('Laranja Velvet')).toBeLessThan(found.indexOf('Cinza Claro'));
  });

  it('keeps the plus sign of a type meaningful', () => {
    const lines = searchCatalog('eSUN', 'PLA+', 'preto').map((color) => color.line);
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.every((line) => line.includes('PLA+'))).toBe(true);
  });

  it('accepts the common misspelling of Voolt3D', () => {
    expect(names('Volt3D', 'PLA', 'azul velvet')[0]).toBe('Azul Velvet');
  });

  it('finds English names by the Portuguese word, complete or partial', () => {
    for (const query of ['azul', 'azu', 'blue']) {
      const [first] = searchCatalog('ELEGOO', 'PETG', query);
      expect(first.name).toBe('Blue');
      expect(first.isApproximate).toBe(false);
    }
  });

  it('requires every word of the query', () => {
    const found = names('ELEGOO', 'PLA', 'azul claro');
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((name) => /blue/i.test(name) && /light/i.test(name))).toBe(true);
  });

  it('narrows by the product line written in the type', () => {
    const lines = searchCatalog('ELEGOO', 'PLA Silk', 'preto').map((c) => c.line);
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.every((line) => /silk/i.test(line))).toBe(true);
  });

  it('never mixes materials', () => {
    expect(names('Voolt3D', 'PETG', 'azul velvet')).toEqual([]);
  });

  it('returns nothing for a blank query, an unknown color or an unknown brand', () => {
    expect(names('ELEGOO', 'PLA', '  ')).toEqual([]);
    expect(names('ELEGOO', 'PLA', 'xyz')).toEqual([]);
    expect(names('Marca X', 'PLA', 'azul')).toEqual([]);
  });

  it('limits the results and gives each one a unique key and a valid color', () => {
    const found = searchCatalog('SUNLU', 'PLA', 'b');
    expect(found).toHaveLength(12);
    expect(new Set(found.map((color) => color.key)).size).toBe(12);
    expect(found.every((color) => /^#[0-9A-F]{6}$/.test(color.hex))).toBe(true);
  });
});

describe('hasCatalogColors', () => {
  it('tells known and unknown brand and type pairs apart', () => {
    expect(hasCatalogColors('ELEGOO', 'PETG')).toBe(true);
    expect(hasCatalogColors('ELEGOO', 'ABS')).toBe(false);
    expect(hasCatalogColors('Marca X', 'PLA')).toBe(false);
    expect(hasCatalogColors('ELEGOO', ' ')).toBe(false);
  });
});
