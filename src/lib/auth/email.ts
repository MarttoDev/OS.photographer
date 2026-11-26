/** Sends the OTP through Resend's HTTP API. Throws on failure; never logs the code. */
export async function sendOtpEmail(env: CloudflareEnv, code: string, requestedFor: string): Promise<void> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.AUTH_EMAIL_FROM,
      to: [env.AUTH_EMAIL_TO],
      subject: "Código de acceso · Octavio Skiaffos",
      html: `
        <div style="font-family:Arial,sans-serif;background:#000;color:#fff;padding:32px">
          <p style="font-size:12px;letter-spacing:3px;text-transform:uppercase;opacity:.6">Octavio Skiaffos · Panel</p>
          <p>Código para acceder como <strong>${escapeHtml(requestedFor)}</strong>:</p>
          <p style="font-size:36px;letter-spacing:8px;font-weight:bold;margin:24px 0">${code}</p>
          <p style="font-size:13px;opacity:.7">Caduca en 5 minutos y solo puede usarse una vez. Si no lo pediste, ignora este correo.</p>
        </div>`,
      text: `Código para acceder como ${requestedFor}: ${code}\nCaduca en 5 minutos y solo puede usarse una vez.`,
    }),
  });
  if (!res.ok) throw new Error(`Resend respondió ${res.status}`);
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
