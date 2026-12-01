'use client';

import useSWR from 'swr';

import { useI18n } from '@/components/I18nProvider';
import { RULES } from '@/lib/compat';

const chiffre = (valeur) => <span className="font-medium tabular-nums text-foreground">{valeur}</span>;

/**
 * Taille du catalogue et du moteur en une phrase, plutôt qu'une bande de gros chiffres
 */
export default function HomeStats () {
  const { t, api } = useI18n();
  const { data: poissons } = useSWR(api('/api/poissons'));
  const { data: familles } = useSWR('/api/poissons/familles');

  const n = poissons?.poissons.length;
  const f = familles?.familles.length;
  const r = RULES.length;

  return (
    // Hauteur réservée pendant le chargement des chiffres : la phrase n'apparaît qu'une fois complète
    <p className="mt-10 min-h-[3rem] max-w-xl text-sm text-muted">
      {n != null && f != null && t(
        <>Le catalogue compte {chiffre(n)} poissons de {chiffre(f)} familles, et le simulateur vérifie {chiffre(r)} règles de compatibilité.</>,
        <>The catalogue lists {chiffre(n)} fish from {chiffre(f)} families, and the simulator checks {chiffre(r)} compatibility rules.</>,
        <>図鑑には{chiffre(f)}科{chiffre(n)}種の魚を掲載し、シミュレーターは{chiffre(r)}の相性ルールでチェックします。</>,
      )}
    </p>
  );
}
