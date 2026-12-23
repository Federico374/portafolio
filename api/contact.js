const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { email = '', subject = '', message = '', website = '' } = body;

    // Honeypot anti-spam: silenciosamente aceptar si un bot completó el campo oculto
    if (String(website).trim() !== '') {
      return res.status(200).json({ ok: true });
    }

    const cleanEmail = String(email).trim();
    const cleanSubject = String(subject).trim();
    const cleanMessage = String(message).trim();

    if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 254) {
      return res.status(400).json({ error: 'invalid_email' });
    }

    if (cleanSubject.length < 2 || cleanSubject.length > 150) {
      return res.status(400).json({ error: 'invalid_subject' });
    }

    if (cleanMessage.length < 5 || cleanMessage.length > 3000) {
      return res.status(400).json({ error: 'invalid_message' });
    }

    const apiKey = process.env.RESEND_API_KEY;
    const contactEmail = process.env.CONTACT_EMAIL;
    const fromEmail = process.env.RESEND_FROM || 'Portafolio <onboarding@resend.dev>';

    if (!apiKey || !contactEmail) {
      console.error('Missing RESEND_API_KEY or CONTACT_EMAIL environment variables.');
      return res.status(500).json({ error: 'server_not_configured' });
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [contactEmail],
        reply_to: cleanEmail,
        subject: `[Portafolio] ${cleanSubject}`,
        text: `Nuevo mensaje desde el portafolio\n\nDe: ${cleanEmail}\nAsunto: ${cleanSubject}\n\nMensaje:\n${cleanMessage}`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #171614; max-width: 600px;">
            <h2 style="margin-bottom: 16px; color: #b84424;">Nuevo mensaje desde tu portafolio</h2>
            <p><strong>De:</strong> ${escapeHtml(cleanEmail)}</p>
            <p><strong>Asunto:</strong> ${escapeHtml(cleanSubject)}</p>
            <hr style="border: none; border-top: 1px solid #ddd8cc; margin: 16px 0;" />
            <p style="white-space: pre-wrap; line-height: 1.6;">${escapeHtml(cleanMessage)}</p>
          </div>
        `,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Resend API error:', response.status, errorData);
      return res.status(502).json({ error: 'delivery_failed' });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Contact handler error:', err);
    return res.status(500).json({ error: 'server_error' });
  }
}
