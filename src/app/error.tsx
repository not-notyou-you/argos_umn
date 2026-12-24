'use client';

import { useTranslations } from 'next-intl';
import { ErrorScreen } from '@/components/error-screen';
import { Button, ButtonLink } from '@/components/ui';

/** Error server/klien di bawah root layout. Digest dicocokkan dengan log server: docker compose logs app | grep <kode>. */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations('errors');
  return (
    <ErrorScreen code="500" full title={t('serverTitle')} body={t('serverBody')}>
      <Button type="button" variant="accent" onClick={() => window.location.reload()}>{t('reload')}</Button>
      <ButtonLink href="/" variant="ghost">{t('home')}</ButtonLink>
      {error.digest && <p className="w-full pt-4 font-mono text-xs text-[#89898e]">{t('code')}: {error.digest}</p>}
    </ErrorScreen>
  );
}
