import Image from 'next/image';

import Texte from '@/components/cours/Texte';

/** Photo d'un biotope (milieu naturel ou bac) et sa légende ; l'auteur et la licence sont listés dans les sources de la page */
export default function BiotopePhoto ({ credit, legende, sizes, priority = false }) {
  return (
    <figure>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-surface">
        <Image src={`/biotopes/${credit.fichier}`} alt={legende?.replace(/\*/g, '') ?? ''} fill sizes={sizes}
               priority={priority} className="object-cover"/>
      </div>
      {legende && <figcaption className="mt-3 text-sm text-foreground/85"><Texte>{legende}</Texte></figcaption>}
    </figure>
  );
}
