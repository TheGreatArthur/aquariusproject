'use client';

import { useEffect, useState } from 'react';

/**
 * État gardé le temps de la session de l'onglet (sessionStorage) : en revenant en arrière sur une page, on la retrouve
 * comme on l'a laissée (page du catalogue, familles ouvertes de l'arbre, onglet du simulateur). Sans stockage
 * disponible (navigation privée stricte), l'état reste simplement en mémoire.
 */
export function useEtatSession (cle, initial) {
  const [valeur, setValeur] = useState(() => {
    if (typeof window === 'undefined')
      return initial;
    try {
      const lu = sessionStorage.getItem(cle);
      return lu === null ? initial : JSON.parse(lu);
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      sessionStorage.setItem(cle, JSON.stringify(valeur));
    } catch {
      // Stockage refusé : l'état reste en mémoire
    }
  }, [cle, valeur]);
  return [valeur, setValeur];
}
