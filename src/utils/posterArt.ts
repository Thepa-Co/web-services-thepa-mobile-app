import type { CSSProperties } from 'react';

import type { Movie } from '../api';

const PALETTES: [string, string, string][] = [
  ['#0b1d3a', '#1f4e8c', '#ff7a59'],
  ['#2a0f2e', '#7b1e5a', '#ffb347'],
  ['#0f2a24', '#1d6b55', '#e8f5c8'],
  ['#1a1a1a', '#4a4a4a', '#ffc72c'],
  ['#3b0d0d', '#a3261e', '#ffd9a0'],
  ['#14213d', '#5c3d99', '#9ad1ff'],
  ['#102a12', '#3c7a2e', '#ffe066'],
  ['#2b1b0e', '#8a4b1f', '#ffcf99'],
];

const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 11) >>> 0;

/** Visuel généré à partir du film quand l'API ne fournit pas d'affiche. */
export const posterArt = (movie: Pick<Movie, 'id' | 'title'>): CSSProperties => {
  const h = hash(movie.id + movie.title);
  const [a, b, c] = PALETTES[h % PALETTES.length];
  const x = 20 + (h % 60);
  const y = 15 + ((h >> 4) % 40);
  const angle = (h >> 8) % 360;
  return {
    background: [
      `radial-gradient(circle at ${x}% ${y}%, ${c} 0 18%, transparent 19%)`,
      `radial-gradient(circle at ${100 - x}% ${y + 30}%, ${c}33 0 30%, transparent 31%)`,
      `linear-gradient(${angle}deg, ${a} 0%, ${b} 100%)`,
    ].join(','),
  };
};
