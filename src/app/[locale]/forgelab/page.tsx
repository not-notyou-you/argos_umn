import { getTranslations } from 'next-intl/server';
import { Container, PageHero, buttonClass } from '@/components/ui';

const GAME_SRC = '/forgelab-game/index.html';

export async function generateMetadata() {
  const t = await getTranslations('forgelab');
  return { title: t('title'), description: t('description') };
}

export default async function ForgeLabPage() {
  const t = await getTranslations('forgelab');
  return (
    <>
      <PageHero title={t('title')} intro={t('description')} />
      <Container>
        <div className="py-10 md:py-14">
          <div className="overflow-hidden rounded-2xl bg-[#2b2e34]">
            <iframe
              src={GAME_SRC}
              title={t('title')}
              allow="fullscreen; autoplay"
              allowFullScreen
              className="block h-[72vh] min-h-[420px] w-full border-0"
            />
          </div>
          <div className="mt-4 flex justify-end">
            <a href={GAME_SRC} target="_blank" rel="noopener" className={buttonClass()}>
              {t('fullscreen')}
            </a>
          </div>
        </div>
      </Container>
    </>
  );
}
