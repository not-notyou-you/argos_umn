import 'server-only';

/**
 * Kirim email lewat API Brevo (HTTPS, tanpa SMTP).
 * BREVO_SENDER_EMAIL harus alamat pengirim yang sudah diverifikasi di akun Brevo.
 */
export const emailConfigured = () => Boolean(process.env.BREVO_API_KEY && process.env.BREVO_SENDER_EMAIL);

export async function sendEmail(to: string, subject: string, text: string, html?: string): Promise<boolean> {
  if (!emailConfigured()) return false;
  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': process.env.BREVO_API_KEY!, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        sender: { email: process.env.BREVO_SENDER_EMAIL, name: process.env.BREVO_SENDER_NAME || 'Argos Club UMN (noreply)' },
        to: [{ email: to }],
        subject,
        textContent: text,
        ...(html ? { htmlContent: html } : {}),
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) console.error('Brevo gagal', res.status, await res.text().catch(() => ''));
    return res.ok;
  } catch (e) {
    console.error('Brevo gagal', e);
    return false;
  }
}
