'use client';

import './globals.css';

/** Cadangan bila root layout sendiri gagal: tanpa provider, jadi teks ditulis langsung dalam dua bahasa. */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased">
        <main className="on-dark slash-bg flex min-h-svh flex-col items-center justify-center gap-4 bg-ink px-6 text-center text-white">
          <p className="text-6xl font-extrabold text-brand-orange">500</p>
          <h1 className="text-3xl font-bold">Terjadi kesalahan di server.</h1>
          <p className="max-w-[46ch] text-[#d3d6da]">Something went wrong on our side. Muat ulang halaman, atau coba lagi beberapa saat lagi.</p>
          <button type="button" onClick={() => window.location.reload()} className="mt-2 rounded-sm bg-brand-orange px-6 py-3 font-bold text-ink">Muat ulang / Reload</button>
          {error.digest && <p className="font-mono text-xs text-[#89898e]">Kode: {error.digest}</p>}
        </main>
      </body>
    </html>
  );
}
