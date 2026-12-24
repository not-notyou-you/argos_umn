'use client';

import { useEffect, useState } from 'react';
import { Container, buttonClass } from '@/components/ui';

/** Dibuka dari tombol "Copy password" di email. Password dibaca dari fragment URL lalu dihapus dari address bar. */
export function CopyPassword() {
  const [password, setPassword] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const value = decodeURIComponent(window.location.hash.slice(1));
    history.replaceState(null, '', window.location.pathname);
    setPassword(value);
    if (value) navigator.clipboard?.writeText(value).then(() => setCopied(true), () => {});
  }, []);

  const copy = async () => {
    if (!password) return;
    await navigator.clipboard.writeText(password);
    setCopied(true);
  };

  return (
    <Container>
      <div className="mx-auto flex max-w-md flex-col items-center gap-5 py-20 text-center">
        <h1 className="text-2xl font-bold text-heading">Temporary password</h1>
        {password === null ? null : password ? (
          <>
            <code className="w-full rounded-sm border-2 border-dashed border-brand-orange bg-surface-muted px-4 py-3 text-xl font-bold tracking-wider text-heading break-all select-all">{password}</code>
            <button type="button" onClick={copy} className={buttonClass()}>{copied ? 'Copied!' : 'Copy password'}</button>
            <p className="text-sm">{copied ? 'The password is on your clipboard. Paste it on the sign-in page.' : 'Tap the button to copy it.'}</p>
            <a href="/login" className={buttonClass('secondary')}>Go to sign in</a>
          </>
        ) : (
          <p>No password found. Open this page from the button in your email.</p>
        )}
      </div>
    </Container>
  );
}
