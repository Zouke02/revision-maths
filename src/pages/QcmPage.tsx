import { Link, useParams, useSearchParams } from 'react-router-dom';
import { QcmCarte } from '../composants/QcmCarte.tsx';
import { trouverChapitre } from '../content/chargement.ts';
import { cleQcm } from '../items.ts';

export function QcmPage() {
  const { chapitreId, qcmId } = useParams();
  const [params] = useSearchParams();
  const ch = trouverChapitre(chapitreId);
  const idx = ch?.qcm.findIndex((q) => q.id === qcmId) ?? -1;
  if (!ch || idx < 0) return <p className="carte">QCM introuvable. <Link to="/">Retour</Link></p>;
  const q = ch.qcm[idx];
  const suivant = ch.qcm[idx + 1];
  return (
    <>
      <p className="fil">
        <Link to={`/chapitre/${ch.id}/qcm`}>← {ch.meta.titre} · tous les QCM</Link>
      </p>
      <QcmCarte
        key={q.id}
        qcm={q}
        cle={cleQcm(ch.id, q.id)}
        chapitre={ch.id}
        numero={idx + 1}
        mode={params.get('mode') === 'erreurs' ? 'erreurs' : 'libre'}
      />
      <nav className="pagination">
        <span />
        {suivant ? <Link to={`/chapitre/${ch.id}/qcm/${suivant.id}`}>QCM suivant →</Link> : <span />}
      </nav>
    </>
  );
}
