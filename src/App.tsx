import { useEffect } from 'react';
import { HashRouter, Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { BoutonTheme } from './composants/Theme.tsx';
import { erreursEnCours } from './progression/stats.ts';
import { useProgression } from './progression/store.ts';
import { Accueil } from './pages/Accueil.tsx';
import { ChapitrePage } from './pages/ChapitrePage.tsx';
import { Entrainement } from './pages/Entrainement.tsx';
import { Erreurs } from './pages/Erreurs.tsx';
import { Examen } from './pages/Examen.tsx';
import { ExercicePage } from './pages/ExercicePage.tsx';
import { GenerateurPage } from './pages/GenerateurPage.tsx';
import { ProgressionPage } from './pages/ProgressionPage.tsx';
import { QcmPage } from './pages/QcmPage.tsx';

function RemonterEnHaut() {
  const { pathname } = useLocation();
  useEffect(() => {
    // Accolades obligatoires : dans les navigateurs récents, scrollTo renvoie une promesse.
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Navigation() {
  const p = useProgression();
  const nbErreurs = erreursEnCours(p).length;
  const lien = ({ isActive }: { isActive: boolean }) => (isActive ? 'actif' : undefined);
  return (
    <nav className="nav" aria-label="Navigation principale">
      <NavLink to="/" end className={lien}>
        <span aria-hidden>🏠</span> Accueil
      </NavLink>
      <NavLink to="/entrainement" className={lien}>
        <span aria-hidden>🎯</span> Entraînement
      </NavLink>
      <NavLink to="/examen" className={lien}>
        <span aria-hidden>⏱️</span> Examen blanc
      </NavLink>
      <NavLink to="/erreurs" className={lien}>
        <span aria-hidden>🔁</span> Mes erreurs{nbErreurs ? <span className="pastille">{nbErreurs}</span> : null}
      </NavLink>
      <NavLink to="/progression" className={lien}>
        <span aria-hidden>📈</span> Progression
      </NavLink>
    </nav>
  );
}

export function App() {
  return (
    <HashRouter>
      <RemonterEnHaut />
      <header className="entete">
        <Link to="/" className="logo">
          <span className="logo-signe">∑</span> Révision maths
        </Link>
        <BoutonTheme />
      </header>
      <Navigation />
      <main className="contenu">
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/chapitre/:chapitreId" element={<Navigate to="lecon" replace />} />
          <Route path="/chapitre/:chapitreId/exercice/:exerciceId" element={<ExercicePage />} />
          <Route path="/chapitre/:chapitreId/qcm/:qcmId" element={<QcmPage />} />
          <Route path="/chapitre/:chapitreId/:onglet" element={<ChapitrePage />} />
          <Route path="/generateur/:generateurId" element={<GenerateurPage />} />
          <Route path="/entrainement" element={<Entrainement />} />
          <Route path="/examen" element={<Examen />} />
          <Route path="/erreurs" element={<Erreurs />} />
          <Route path="/progression" element={<ProgressionPage />} />
          <Route
            path="*"
            element={
              <div className="carte">
                <h1>Page introuvable</h1>
                <p>
                  <Link to="/">Retour à l’accueil</Link>
                </p>
              </div>
            }
          />
        </Routes>
      </main>
    </HashRouter>
  );
}
