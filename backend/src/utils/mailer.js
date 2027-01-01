const nodemailer = require('nodemailer');

function parseFrom(rawFrom) {
  const clean = String(rawFrom || '').trim();
  const match = clean.match(/^"?([^"<]+)"?\s*<([^>]+)>$/);
  if (match) {
    return { name: match[1].trim(), email: match[2].trim() };
  }
  return { name: '', email: clean };
}

function getEmailConfig() {
  const brevoApiKey = (process.env.BREVO_API_KEY || '').trim();
  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
  const host = (process.env.SMTP_HOST || '').trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  const from = (process.env.EMAIL_FROM || process.env.SMTP_FROM || user || '').trim();

  if (brevoApiKey && from) {
    return {
      provider: 'brevo',
      providerLabel: 'Brevo HTTPS API (port 443)',
      configured: true,
      from,
      host: 'api.brevo.com',
      port: 443,
    };
  }

  if (resendApiKey && from) {
    return {
      provider: 'resend',
      providerLabel: 'Resend HTTPS API (port 443)',
      configured: true,
      from,
      host: 'api.resend.com',
      port: 443,
    };
  }

  if (host && port && user && pass && from) {
    return {
      provider: 'smtp',
      providerLabel: `SMTP (${host}:${port})`,
      configured: true,
      from,
      host,
      port,
      user,
      pass,
    };
  }

  return {
    provider: 'none',
    providerLabel: 'Not configured',
    configured: false,
    from: from || null,
    host: host || null,
    port: null,
  };
}

function getSmtpConfig() {
  return getEmailConfig();
}

function createTransporter(options = {}) {
  const cfg = getEmailConfig();
  if (cfg.provider !== 'smtp') {
    throw new Error(
      'SMTP is not configured. Add BREVO_API_KEY + EMAIL_FROM (recommended on Render Free) or SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM.'
    );
  }
  const usePool = Boolean(options.pool);
  return {
    transporter: nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.port === 465,
      requireTLS: cfg.port === 587,
      family: 4, // Avoid IPv6 hangs in cloud containers
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: {
        user: cfg.user,
        pass: cfg.pass,
      },
      pool: usePool,
      ...(usePool ? { maxConnections: 2, maxMessages: 100 } : {}),
    }),
    from: cfg.from,
  };
}

async function sendViaBrevo({ from, to, subject, text, html }) {
  const apiKey = (process.env.BREVO_API_KEY || '').trim();
  const parsedSender = parseFrom(from);
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': apiKey,
    },
    body: JSON.stringify({
      sender: parsedSender.name
        ? { name: parsedSender.name, email: parsedSender.email }
        : { email: parsedSender.email },
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || `Brevo API error (${res.status})`);
  }
  return res.json().catch(() => ({}));
}

async function sendViaResend({ from, to, subject, text, html }) {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      text,
      html,
    }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || `Resend API error (${res.status})`);
  }
  return res.json().catch(() => ({}));
}

async function sendEmail({ transporter, from, provider, to, subject, text, html }) {
  if (provider === 'brevo') {
    return sendViaBrevo({ from, to, subject, text, html });
  }
  if (provider === 'resend') {
    return sendViaResend({ from, to, subject, text, html });
  }
  try {
    return await transporter.sendMail({ from, to, subject, text, html });
  } catch (err) {
    const msg = String(err?.message || '');
    if (
      err?.code === 'ETIMEDOUT' ||
      err?.code === 'ESOCKET' ||
      /timeout|timed out/i.test(msg)
    ) {
      throw new Error(
        `SMTP connection timed out (${msg}). Note: Render Free web services block outbound SMTP ports 25/465/587. Use BREVO_API_KEY (recommended, port 443 HTTPS) or RESEND_API_KEY on Render, or upgrade Render to a paid instance.`
      );
    }
    throw err;
  }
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
  getEmailConfig,
  getSmtpConfig,
  createTransporter,
  sendEmail,
  renderTemplate,
  buildHtmlEmail,
};
