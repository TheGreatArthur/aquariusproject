'use client';

import { Block, ProfileSources } from '@/components/fish/FishProfile';
import { useI18n } from '@/components/I18nProvider';
import Prose from '@/components/Prose';

const BLOCKS = [
  ['maintenance', 'Entretien et installation', 'Care and setup', '飼育と設備'],
  ['alimentation', 'Alimentation', 'Feeding', '餌'],
  ['reproduction', 'Reproduction', 'Breeding', '繁殖'],
];

/** Conseils de maintenance d'un invertébré, présentés comme la fiche « Dans la nature », puis les sources */
export default function InvertebrateCare ({ profil, credits }) {
  const { t } = useI18n();
  return (
    <section className="mt-24" aria-labelledby="aquarium-title">
      <div>
        <h2 id="aquarium-title" className="text-3xl font-semibold sm:text-4xl">{t('En aquarium', 'In the aquarium', '水槽での飼育')}</h2>
      </div>

      <div className="mt-10 grid gap-6">
        {BLOCKS.map(([field, title, titleEn, titleJa]) => (
          <div key={field}>
            <Block title={t(title, titleEn, titleJa)} id={`${field}-title`}>
              <div className="mt-5 max-w-3xl space-y-4 text-[0.95rem] leading-relaxed text-foreground/85">
                <Prose text={profil[field]}/>
              </div>
            </Block>
          </div>
        ))}

        <ProfileSources sources={profil.sources} credits={credits}/>
      </div>
    </section>
  );
}
