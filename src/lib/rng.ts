// Générateur pseudo-aléatoire déterministe (mulberry32) : la même graine redonne le même énoncé.

export interface Rng {
  /** Réel dans [0, 1[. */
  next(): number;
  /** Entier dans [a, b] (bornes incluses). */
  int(a: number, b: number): number;
  /** Entier non nul dans [a, b]. */
  intNonNul(a: number, b: number): number;
  pick<T>(t: readonly T[]): T;
  shuffle<T>(t: readonly T[]): T[];
  bool(): boolean;
}

export function creerRng(graine: number): Rng {
  let s = graine >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (a: number, b: number) => a + Math.floor(next() * (b - a + 1));
  return {
    next,
    int,
    intNonNul(a, b) {
      for (;;) {
        const x = int(a, b);
        if (x !== 0) return x;
      }
    },
    pick(t) {
      return t[Math.floor(next() * t.length)];
    },
    shuffle(t) {
      const r = [...t];
      for (let i = r.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [r[i], r[j]] = [r[j], r[i]];
      }
      return r;
    },
    bool() {
      return next() < 0.5;
    },
  };
}

export function nouvelleGraine(): number {
  return Math.floor(Math.random() * 2 ** 31);
}
