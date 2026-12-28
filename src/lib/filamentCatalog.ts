import catalog from '../data/filamentCatalog.json';
import { foldText } from './text';

type CatalogLine = {
  brand: string;
  material: string;
  line: string;
  isApproximate?: boolean;
  colors: Record<string, string>;
};

export type CatalogColor = {
  key: string;
  name: string;
  hex: string;
  line: string;
  isApproximate: boolean;
};

const MAX_RESULTS = 12;

const lines = catalog as unknown as CatalogLine[];

const brandAliases: Record<string, string> = { volt3d: 'voolt3d', bambu: 'bambulab' };

// Most brands publish color names in English; the user types in Portuguese.
const englishWords: Record<string, string[]> = {
  amarelo: ['yellow'],
  azul: ['blue'],
  bege: ['beige'],
  branco: ['white'],
  ciano: ['cyan'],
  cinza: ['grey', 'gray'],
  claro: ['light'],
  cobre: ['copper'],
  creme: ['cream'],
  dourado: ['gold', 'golden'],
  escuro: ['dark'],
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
function matchRank(typedWords: string[], nameWords: string[]): 0 | 1 | null {
  let rank: 0 | 1 = 0;
  for (const typed of typedWords) {
    const prefixes = prefixesFor(typed);
    if (nameWords.some((word) => prefixes.some((p) => word.startsWith(p)))) continue;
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
    for (const [name, hex] of Object.entries(line.colors)) {
      const rank = matchRank(wanted, wordsOf(name));
      if (rank === null) continue;
      found.push({
        rank,
        color: {
          key: `${line.material}|${line.line}|${name}`,
          name,
          hex,
          line: line.line,
          isApproximate: line.isApproximate === true,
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
