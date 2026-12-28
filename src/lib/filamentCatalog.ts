import catalog from '../data/filamentCatalog.json';
import { foldText } from './text';

type CatalogLine = {
  brand: string;
  material: string;
  line: string;
  isApproximate?: boolean;
  colors: Record<string, string | string[]>;
};

export type CatalogColor = {
  key: string;
  name: string;
  hexes: string[];
  line: string;
  isApproximate: boolean;
  // What choosing the color writes in the form; productLine is '' when there is none.
  colorName: string;
  productLine: string;
};

const MAX_RESULTS = 12;

const lines = catalog as unknown as CatalogLine[];

const brandAliases: Record<string, string> = { volt3d: 'voolt3d', bambu: 'bambulab' };

// Most brands publish color names in English; the user types in Portuguese.
const englishWords: Record<string, string[]> = {
  amarelo: ['yellow'],
  arco: ['rainbow'],
  azul: ['blue'],
  bege: ['beige'],
  bicolor: ['dual', 'duo'],
  branco: ['white'],
  ciano: ['cyan'],
  cinza: ['grey', 'gray'],
  claro: ['light'],
  cobre: ['copper'],
  creme: ['cream'],
  dourado: ['gold', 'golden'],
  duo: ['dual'],
  escuro: ['dark'],
  iris: ['rainbow'],
  laranja: ['orange'],
  lilas: ['lilac', 'lavender'],
  madeira: ['wood'],
  marrom: ['brown'],
  oliva: ['olive'],
  prata: ['silver'],
  preto: ['black'],
  rosa: ['pink'],
  roxo: ['purple', 'violet'],
  transparente: ['transparent', 'clear'],
  tricolor: ['tri'],
  turquesa: ['turquoise', 'teal'],
  verde: ['green'],
  vermelho: ['red'],
  vinho: ['wine', 'burgundy'],
};

function wordsOf(text: string): string[] {
  return foldText(text)
    .split(/[^a-z0-9+]+/)
    .filter((word) => word !== '');
}

const FINISH_LINE =
  /silk|matte|metallic|sparkle|wood|galaxy|marble|glow|pastel|rainbow|twinkling|translucent/i;
const FINISH_IN_NAME = /^(.+) (Velvet|V-Silk|Wood|Cosmos)$/;

// "Silk PLA+ Rainbow" reads "Silk Rainbow" under the PLA group; "PLA+" stays whole.
// Voolt3D writes the line at the end of the color: "Azul Velvet".
function formTexts(material: string, line: string, name: string) {
  if (line === material) {
    const match = FINISH_IN_NAME.exec(name);
    return { colorName: match?.[1] ?? name, productLine: match?.[2] ?? '' };
  }
  if (!FINISH_LINE.test(line)) return { colorName: name, productLine: line };
  const words = line.split(' ').filter((word) => word.replace('+', '') !== material);
  return { colorName: name, productLine: words.join(' ') };
}

function brandKey(name: string): string {
  const key = foldText(name).replace(/[^a-z0-9]/g, '');
  return brandAliases[key] ?? key;
}

// "PLA" matches every PLA line; "PLA Silk" only the lines with both words.
function linesFor(brandName: string, typeName: string): CatalogLine[] {
  const brand = brandKey(brandName);
  const typeWords = wordsOf(typeName);
  if (typeWords.length === 0) return [];
  return lines.filter((line) => {
    if (brandKey(line.brand) !== brand) return false;
    const lineWords = wordsOf(`${line.material} ${line.line}`);
    return typeWords.every((word) => lineWords.includes(word));
  });
}

export function hasCatalogColors(brandName: string, typeName: string): boolean {
  return linesFor(brandName, typeName).length > 0;
}

// The beginnings of a word of the name that a typed word stands for.
function prefixesFor(typed: string): string[] {
  const translated =
    typed.length < 2
      ? []
      : Object.entries(englishWords)
          .filter(([portuguese]) => portuguese.startsWith(typed))
          .flatMap(([, english]) => english);
  return [typed, ...translated];
}

// 0 when every typed word begins a word of the name, 1 when some is only inside one,
// null when the name does not match.
function matchRank(
  typedWords: string[],
  nameWords: string[],
  lineWords: string[],
): 0 | 1 | null {
  let rank: 0 | 1 = 0;
  for (const typed of typedWords) {
    const prefixes = prefixesFor(typed);
    // A line such as "Silk PLA+ Rainbow" says what its names ("Rainbow 02") do not.
    const words = typed.length > 2 ? [...nameWords, ...lineWords] : nameWords;
    if (words.some((word) => prefixes.some((p) => word.startsWith(p)))) continue;
    if (!nameWords.some((word) => word.includes(typed))) return null;
    rank = 1;
  }
  return rank;
}

export function searchCatalog(
  brandName: string,
  typeName: string,
  query: string,
): CatalogColor[] {
  const wanted = wordsOf(query);
  if (wanted.length === 0) return [];
  const found: { rank: number; color: CatalogColor }[] = [];
  for (const line of linesFor(brandName, typeName)) {
    const lineWords = wordsOf(line.line).filter((word) => !/^(pla|petg)/.test(word));
    for (const [name, value] of Object.entries(line.colors)) {
      const rank = matchRank(wanted, wordsOf(name), lineWords);
      if (rank === null) continue;
      found.push({
        rank,
        color: {
          key: `${line.material}|${line.line}|${name}`,
          name,
          hexes: Array.isArray(value) ? value : [value],
          line: line.line,
          isApproximate: line.isApproximate === true,
          ...formTexts(line.material, line.line, name),
        },
      });
    }
  }
  // The plainest names first: "Blue" before "Light Blue Metallic".
  return found
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        wordsOf(a.color.name).length - wordsOf(b.color.name).length ||
        a.color.name.localeCompare(b.color.name) ||
        a.color.line.localeCompare(b.color.line),
    )
    .slice(0, MAX_RESULTS)
    .map((match) => match.color);
}
