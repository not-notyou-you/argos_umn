import 'server-only';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Email password sementara. Gaya inline dan tabel supaya rapi di Gmail/Outlook. */
export function temporaryPasswordEmail({ username, password, base }: { username: string; password: string; base: string }) {
  const loginUrl = `${base}/login`;
  const subject = 'Your temporary password for Argos Club UMN';
  const text = [
    'Hi there,',
    '',
    'A committee member has reset the password for your Argos Club UMN account.',
    '',
    `Username: ${username}`,
    `Temporary password: ${password}`,
    '',
    `Sign in at ${loginUrl} and you will be asked to choose a new password right away.`,
    '',
    "If you didn't expect this, contact the Argos committee.",
    '',
    'This is an automated message. Please do not reply.',
  ].join('\n');

  const u = esc(username), p = esc(password), l = esc(loginUrl), b = esc(base);
  // Email tidak bisa menjalankan JavaScript, jadi tombol salin membuka halaman kecil yang menyalin password.
  // Password ada di fragment (#), yang tidak pernah dikirim ke server atau tercatat di log.
  const c = esc(`${base}/copy-password#${encodeURIComponent(password)}`);
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${subject}</title>
<style>
  @media (prefers-color-scheme: dark){
    .page{background:#121417!important}
    .sheet{background:#25292f!important}
    .lead{color:#c4c8ce!important}
    .lead strong{color:#f2f4f5!important}
    .cred{background:#1c1f24!important;border:1px solid #3a3f47!important}
    .note{background:#2a2119!important;color:#c4c8ce!important}
  }
</style></head>
<body class="page" style="margin:0;padding:0;background:#e9edf0;font-family:'Segoe UI',Helvetica,Arial,sans-serif;color:#1c1f24">
<div style="display:none;max-height:0;overflow:hidden">Your account password was reset. Here is how to sign in.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="page" bgcolor="#e9edf0" style="background:#e9edf0;padding:32px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="sheet" bgcolor="#ffffff" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
  <tr><td bgcolor="#1c1f24" style="background:#1c1f24;padding:34px 32px 30px;border-top:6px solid #66b5c5">
    <table role="presentation" cellpadding="0" cellspacing="0"><tr>
      <td valign="middle" style="padding-right:16px"><img src="${b}/brand/argos-helmet-white.png" alt="" width="60" height="57" style="display:block;width:60px;height:57px;border:0"></td>
      <td valign="middle">
        <div style="font-size:26px;line-height:1;font-weight:800;letter-spacing:.14em;color:#ffffff">ARGOS</div>
        <div style="margin-top:6px;font-size:12px;line-height:1;font-weight:700;letter-spacing:.32em;color:#f79552">CLUB &middot; UMN</div>
      </td>
    </tr></table>
    <div style="margin-top:26px;font-size:28px;line-height:1.2;font-weight:800;color:#ffffff">Your password<br>has been reset</div>
    <div style="margin-top:10px;font-size:14px;line-height:1.6;color:#c9ced4">Account security notice</div>
  </td></tr>
  <tr><td bgcolor="#f79552" style="background:#f79552;height:5px;line-height:5px;font-size:0">&nbsp;</td></tr>
  <tr><td style="padding:30px 32px 6px">
    <p class="lead" style="margin:0;font-size:15px;line-height:1.65;color:#4e5056">Hi there, a committee member reset the password for your <strong style="color:#1c1f24">Argos Club UMN</strong> account. Use the details below to sign in, then choose a new password of your own.</p>
  </td></tr>
  <tr><td style="padding:22px 32px 8px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="cred" bgcolor="#1c1f24" style="background:#1c1f24;border-radius:14px">
      <tr><td style="padding:22px 24px 0">
        <div style="font-size:11px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#66b5c5">Username</div>
        <div style="margin-top:8px;font-size:20px;font-weight:700;color:#ffffff;font-family:Consolas,'Courier New',monospace">${u}</div>
      </td></tr>
      <tr><td style="padding:18px 24px 0"><div style="height:1px;line-height:1px;font-size:0;background:#3a3f47">&nbsp;</div></td></tr>
      <tr><td style="padding:18px 24px 24px">
        <div style="font-size:11px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#66b5c5">Temporary password</div>
        <div style="margin-top:10px;padding:14px 16px;border:2px dashed #f79552;border-radius:10px;background:#262a30;text-align:center">
          <span style="font-family:Consolas,'Courier New',monospace;font-size:24px;font-weight:700;letter-spacing:.12em;color:#f79552;-webkit-user-select:all;user-select:all;word-break:break-all">${p}</span>
        </div>
      </td></tr>
    </table>
  </td></tr>
  <tr><td align="center" style="padding:14px 32px 4px">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%"><tr>
      <td align="center" style="padding:6px"><a href="${c}" style="display:block;padding:14px 18px;background:#ffffff;color:#1c1f24;border:2px solid #1c1f24;border-radius:10px;font-size:15px;font-weight:700;text-decoration:none">Copy password</a></td>
      <td align="center" style="padding:6px"><a href="${l}" style="display:block;padding:16px 18px;background:#f79552;color:#1c1f24;border-radius:10px;font-size:15px;font-weight:700;text-decoration:none">Sign in to Argos &rarr;</a></td>
    </tr></table>
    <p style="margin:12px 0 0;font-size:13px;color:#89898e">or open <a href="${l}" style="color:#2f6d7a">${l}</a></p>
  </td></tr>
  <tr><td style="padding:20px 32px 32px">
    <p class="note" style="margin:0;padding:14px 16px;background:#fff4ea;border-left:4px solid #f79552;border-radius:8px;font-size:13px;line-height:1.55;color:#4e5056"><strong style="color:#a84e17">Heads up:</strong> this password works once. You'll be asked to set a new one right after signing in. If you didn't expect this email, contact the Argos committee.</p>
  </td></tr>
  <tr><td bgcolor="#1c1f24" style="background:#1c1f24;padding:22px 32px;font-size:12px;line-height:1.6;color:#89898e">
    <strong style="color:#ffffff">Argos Club @ UMN</strong><br>Big Data Laboratory C509 &middot; Universitas Multimedia Nusantara<br>
    This is an automated message. Please do not reply.
  </td></tr>
</table>
</td></tr></table>
</body></html>`;
  return { subject, text, html };
}
