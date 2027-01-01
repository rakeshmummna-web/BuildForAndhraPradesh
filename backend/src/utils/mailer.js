const nodemailer = require('nodemailer');

function getSmtpConfig() {
  const host = (process.env.SMTP_HOST || '').trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  const from = (process.env.SMTP_FROM || user || '').trim();
  const configured = Boolean(host && port && user && pass && from);

  return { host, port, user, pass, from, configured };
}

function createTransporter() {
  const cfg = getSmtpConfig();
  if (!cfg.configured) {
    throw new Error(
      'SMTP is not configured. Please set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and SMTP_FROM in environment variables.'
    );
  }
  return {
    transporter: nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.port === 465,
      auth: {
        user: cfg.user,
        pass: cfg.pass,
      },
      pool: true,
      maxConnections: 3,
      maxMessages: 100,
    }),
    from: cfg.from,
  };
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderTemplate(template, vars) {
  return String(template || '')
    .replace(/\{\{\s*teamName\s*\}\}/gi, vars.teamName || '')
    .replace(/\{\{\s*leaderName\s*\}\}/gi, vars.leaderName || '')
    .replace(/\{\{\s*registrationId\s*\}\}/gi, vars.registrationId || '')
    .replace(/\{\{\s*campus\s*\}\}/gi, vars.campus || '')
    .replace(/\{\{\s*phase1Url\s*\}\}/gi, vars.phase1Url || '');
}

function buildHtmlEmail({ subject, bodyText, phase1Url, teamName, registrationId }) {
  const safeBody = escapeHtml(bodyText).replace(/\n/g, '<br />');
  const safeUrl = escapeHtml(phase1Url);
  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#f4f7fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0f172a;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border:1px solid #e2e8f0;">
            <tr>
              <td style="background:#1d4ed8;padding:20px 28px;color:#ffffff;">
                <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;opacity:0.9;">RGUKT-AP · UCIFT</p>
                <h1 style="margin:6px 0 0;font-size:19px;font-weight:700;line-height:1.3;">${escapeHtml(subject)}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 28px;font-size:14.5px;line-height:1.65;color:#1e293b;">
                ${safeBody}
                ${
                  phase1Url
                    ? `<div style="margin:24px 0 18px;padding:16px;background:#eff6ff;border:1px solid #bfdbfe;">
                        <p style="margin:0 0 8px;font-size:12px;color:#1e40af;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;">Team: ${escapeHtml(teamName)} · ID: ${escapeHtml(registrationId)}</p>
                        <a href="${safeUrl}" style="display:inline-block;background:#1d4ed8;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:10px 20px;border-radius:6px;">Open Phase-1 Submission Portal &rarr;</a>
                        <p style="margin:10px 0 0;font-size:12px;color:#475569;word-break:break-all;">Direct link: <a href="${safeUrl}" style="color:#1d4ed8;">${safeUrl}</a></p>
                      </div>`
                    : ''
                }
              </td>
            </tr>
            <tr>
              <td style="padding:14px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
                30 days Techno-Intellect Challenge To Empower/Innovate/Create For Frontier Andhra Pradesh (Edition 1)<br />
                University Centre for Innovation and Frontier Technologies (UCIFT), Amaravati Quantum Valley, Vijayawada
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

module.exports = {
  getSmtpConfig,
  createTransporter,
  renderTemplate,
  buildHtmlEmail,
};
