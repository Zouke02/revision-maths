import type { Niveau } from '../content/schema.ts';
import { NOM_NIVEAU, NOM_PROVENANCE, type Provenance } from '../items.ts';

export function BadgeNiveau({ niveau }: { niveau: Niveau }) {
  return (
    <span className={`badge niveau-${niveau}`} title={`Niveau ${niveau} sur 3`}>
      {'●'.repeat(niveau)}
      {'○'.repeat(3 - niveau)} {NOM_NIVEAU[niveau]}
    </span>
  );
}

export function BadgeProvenance({ provenance, source }: { provenance: Provenance; source?: string }) {
  return (
    <span className={`badge prov-${provenance}`} title={source}>
      {provenance === 'prof' ? '🎓' : provenance === 'genere' ? '🎲' : '✍️'} {NOM_PROVENANCE[provenance]}
      {source ? <span className="badge-source"> · {source}</span> : null}
    </span>
  );
}

export function BadgeEtat({ score }: { score: number | undefined }) {
  if (score === undefined) return <span className="badge etat-nouveau">Pas encore fait</span>;
  if (score >= 1) return <span className="badge etat-ok">✔ Réussi</span>;
  if (score > 0) return <span className="badge etat-partiel">◐ Partiel</span>;
  return <span className="badge etat-ko">✘ Raté</span>;
}
