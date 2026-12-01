import { useEffect, useState } from 'react';

type Choix = 'auto' | 'clair' | 'sombre';
const CLE = 'revision-maths:theme';
const media = () => window.matchMedia('(prefers-color-scheme: dark)');

function appliquer(choix: Choix) {
  const sombre = choix === 'sombre' || (choix === 'auto' && media().matches);
  document.documentElement.dataset.theme = sombre ? 'sombre' : 'clair';
}

const SUIVANT: Record<Choix, Choix> = { auto: 'clair', clair: 'sombre', sombre: 'auto' };
const LIBELLE: Record<Choix, string> = { auto: '🌓 Auto', clair: '☀️ Clair', sombre: '🌙 Sombre' };

export function BoutonTheme() {
  const [choix, setChoix] = useState<Choix>(() => (localStorage.getItem(CLE) as Choix | null) ?? 'auto');

  useEffect(() => {
    appliquer(choix);
    localStorage.setItem(CLE, choix);
    if (choix !== 'auto') return;
    const mq = media();
    const f = () => appliquer('auto');
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, [choix]);

  return (
    <button
      type="button"
      className="bouton-theme"
      onClick={() => setChoix(SUIVANT[choix])}
      title="Changer le thème (auto suit le réglage du téléphone)"
    >
      {LIBELLE[choix]}
    </button>
  );
}
