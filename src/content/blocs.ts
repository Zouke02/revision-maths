// Blocs spéciaux utilisables dans le Markdown des leçons, fiches, énoncés et corrigés.
//
//   :::definition[Matrice carrée]
//   Texte de la définition…
//   :::
//
//   ::::exemple[Calculer un déterminant]
//   Énoncé…
//   :::solution
//   Solution masquée (on clique pour l'afficher).
//   :::
//   ::::
//
// Un bloc qui en contient un autre doit avoir plus de « : » que lui.

import type { Root, Paragraph, PhrasingContent, Text } from 'mdast';
import { visit, SKIP } from 'unist-util-visit';

export const BLOCS: Record<string, { titre: string; icone: string }> = {
  idee: { titre: 'L’idée', icone: '💡' },
  definition: { titre: 'Définition', icone: '📘' },
  propriete: { titre: 'Propriété', icone: '📐' },
  theoreme: { titre: 'Théorème', icone: '🏛️' },
  methode: { titre: 'Méthode', icone: '🛠️' },
  exemple: { titre: 'Exemple', icone: '✏️' },
  solution: { titre: 'Solution', icone: '✅' },
  remarque: { titre: 'Remarque', icone: '👉' },
  attention: { titre: 'Attention', icone: '⚠️' },
  correction: { titre: 'Correction du support', icone: '⚠️' },
  complement: { titre: 'Complément (hors support du prof)', icone: '➕' },
};

export const NOMS_BLOCS = Object.keys(BLOCS);

type NoeudDirective = {
  type: 'containerDirective' | 'leafDirective' | 'textDirective';
  name: string;
  attributes?: Record<string, string | null | undefined> | null;
  children: unknown[];
  data?: Record<string, unknown>;
};

/** Plugin remark : transforme les blocs ::: en éléments HTML stylés (<details> pour les solutions). */
export function remarkBlocs() {
  return (tree: Root) => {
    visit(tree, (node, index, parent) => {
      const n = node as unknown as NoeudDirective;
      if (n.type === 'textDirective' || n.type === 'leafDirective') {
        // Directive inconnue dans du texte (ex. « 10:h ») : on remet le texte tel quel.
        if (parent && typeof index === 'number') {
          const texte: Text = { type: 'text', value: (n.type === 'leafDirective' ? '::' : ':') + n.name };
          const enfants = (n.children as PhrasingContent[]) ?? [];
          (parent.children as unknown[]).splice(index, 1, texte, ...enfants);
          return [SKIP, index + 1 + enfants.length];
        }
        return;
      }
      if (n.type !== 'containerDirective') return;
      const bloc = BLOCS[n.name];
      const data = (n.data ??= {});
      if (!bloc) {
        data.hName = 'div';
        data.hProperties = { className: ['bloc', 'bloc-inconnu'] };
        return;
      }
      // Le titre entre crochets est stocké comme premier paragraphe marqué directiveLabel.
      let label: PhrasingContent[] | null = null;
      const premier = n.children[0] as (Paragraph & { data?: { directiveLabel?: boolean } }) | undefined;
      if (premier?.type === 'paragraph' && premier.data?.directiveLabel) {
        label = premier.children;
        n.children.shift();
      }
      if (n.name === 'solution') {
        data.hName = 'details';
        data.hProperties = { className: ['bloc', 'bloc-solution'] };
        n.children.unshift({
          type: 'paragraph',
          data: { hName: 'summary' },
          children: label ?? [{ type: 'text', value: 'Voir la solution' }],
        });
        return;
      }
      data.hName = 'div';
      data.hProperties = { className: ['bloc', `bloc-${n.name}`] };
      const titre: PhrasingContent[] = [{ type: 'text', value: `${bloc.icone} ${bloc.titre}` }];
      if (label) titre.push({ type: 'text', value: ' — ' }, ...label);
      n.children.unshift({
        type: 'paragraph',
        data: { hName: 'div', hProperties: { className: ['bloc-titre'] } },
        children: titre,
      });
    });
  };
}
