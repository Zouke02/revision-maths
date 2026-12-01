import { parse } from 'yaml';

/** Sépare l'en-tête YAML (entre deux lignes « --- ») du corps Markdown. */
export function separerFrontmatter(source: string): { meta: unknown; corps: string } {
  const texte = source.replace(/^﻿/, '').replace(/\r\n/g, '\n');
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(texte);
  if (!m) return { meta: {}, corps: texte };
  return { meta: parse(m[1]) ?? {}, corps: texte.slice(m[0].length) };
}
