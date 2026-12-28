import { useState } from 'react';

import { normalizeHex } from '../lib/filaments';

// The colors of a filament while it is edited: one text per color, valid or not. The
// palette and the code field change the active one.
export function useHexSlots(initial: string[]) {
  const [texts, setTexts] = useState(initial);
  const [activeIndex, setActiveIndex] = useState(0);

  return {
    texts,
    activeIndex,
    activeText: texts[activeIndex],
    validHexes: texts.map(normalizeHex).filter((hex) => hex !== null),
    // A color added and left blank is just not part of the filament.
    filledCount: texts.filter((text) => text.trim() !== '').length,
    select: setActiveIndex,
    changeActive: (text: string) =>
      setTexts(texts.map((current, i) => (i === activeIndex ? text : current))),
    replaceAll: (hexes: string[]) => {
      setTexts(hexes);
      setActiveIndex(0);
    },
    add: () => {
      setTexts([...texts, '']);
      setActiveIndex(texts.length);
    },
    removeActive: () => {
      setTexts(texts.filter((_, i) => i !== activeIndex));
      setActiveIndex(Math.max(activeIndex - 1, 0));
    },
  };
}
