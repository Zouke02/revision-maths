import { Children, isValidElement, memo, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkDirective from 'remark-directive';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { remarkBlocs } from '../content/blocs.ts';

const remarkPlugins = [remarkGfm, remarkMath, remarkDirective, remarkBlocs];
const rehypePlugins: [typeof rehypeKatex, { strict: 'ignore'; throwOnError: false }][] = [
  [rehypeKatex, { strict: 'ignore', throwOnError: false }],
];

/** Texte brut d'un titre (pour fabriquer une ancre). */
export function texteBrut(n: ReactNode): string {
  if (typeof n === 'string' || typeof n === 'number') return String(n);
  if (Array.isArray(n)) return n.map(texteBrut).join('');
  if (isValidElement(n)) return texteBrut((n.props as { children?: ReactNode }).children);
  return '';
}

export function ancre(texte: string): string {
  return texte
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const composants: Components = {
  h2: ({ children }) => <h2 id={ancre(texteBrut(children))}>{children}</h2>,
  h3: ({ children }) => <h3 id={ancre(texteBrut(children))}>{children}</h3>,
  table: ({ children }) => (
    <div className="table-defile">
      <table>{children}</table>
    </div>
  ),
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  ),
};

const composantsEnLigne: Components = {
  ...composants,
  p: ({ children }) => <>{Children.toArray(children)}</>,
};

/** Affiche du Markdown avec formules KaTeX et blocs ::: (définition, exemple, solution masquée…). */
export const Md = memo(function Md({ children, enLigne = false, className }: { children: string; enLigne?: boolean; className?: string }) {
  const contenu = (
    <ReactMarkdown
      remarkPlugins={remarkPlugins}
      rehypePlugins={rehypePlugins}
      components={enLigne ? composantsEnLigne : composants}
    >
      {children}
    </ReactMarkdown>
  );
  return enLigne ? <span className={className ?? 'md-ligne'}>{contenu}</span> : <div className={className ?? 'md'}>{contenu}</div>;
});
