import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { validerContenu } from './outils/validation-contenu.ts';
import { compterGenerateursParChapitre } from './src/generateurs/index.ts';

const racine = fileURLToPath(new URL('.', import.meta.url));

/** Vérifie content/ au démarrage, à chaque modification (en dev) et avant chaque build. */
function validationContenu(): Plugin {
  let estBuild = false;
  const valider = () => validerContenu(racine, compterGenerateursParChapitre());
  const afficher = (avertissements: string[]) =>
    avertissements.forEach((a) => console.warn(`\x1b[33m[contenu] ${a}\x1b[0m`));
  return {
    name: 'validation-contenu',
    configResolved(c) {
      estBuild = c.command === 'build';
    },
    buildStart() {
      if (!estBuild) return;
      const r = valider();
      afficher(r.avertissements);
      if (r.erreurs.length) this.error(`Contenu invalide :\n- ${r.erreurs.join('\n- ')}`);
    },
    configureServer(server) {
      const verifier = () => {
        const r = valider();
        afficher(r.avertissements);
        if (r.erreurs.length) {
          const message = `Contenu invalide :\n- ${r.erreurs.join('\n- ')}`;
          console.error(`\x1b[31m${message}\x1b[0m`);
          server.ws.send({ type: 'error', err: { message, stack: '', plugin: 'validation-contenu' } });
        } else console.log('\x1b[32m[contenu] OK\x1b[0m');
      };
      verifier();
      server.watcher.on('change', (f) => /[\\/]content[\\/]/.test(f) && verifier());
      server.watcher.on('add', (f) => /[\\/]content[\\/]/.test(f) && verifier());
    },
  };
}

export default defineConfig({
  // Chemins relatifs : le site fonctionne à la racine (Vercel) comme dans un sous-dossier (GitHub Pages).
  base: './',
  plugins: [react(), validationContenu()],
  server: { port: 5173 },
  // Un seul fichier JS (~320 ko compressé, KaTeX et contenu compris) : acceptable pour un site personnel.
  build: { chunkSizeWarningLimit: 1600 },
});
