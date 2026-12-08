// POST /api/lead — validates a direct site inquiry and emails SHOP_NOTIFICATION_EMAIL if WEB3FORMS_KEY is configured.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json(
      { ok: false, errors: ['Request body must be valid JSON.'] },
      { status: 400 }
    );
  }

  const errors = [];
  const { name, email, message } = body || {};
  if (typeof name !== 'string' || !name.trim()) errors.push('name is required.');
  if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) {
    errors.push('email must look like a valid email address.');
  }
  if (typeof message !== 'string' || !message.trim()) errors.push('message is required.');
  if (errors.length) return Response.json({ ok: false, errors }, { status: 400 });

  const cleanLead = {
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
    location: typeof body.location === 'string' ? body.location.trim() : '',
    product: typeof body.product === 'string' ? body.product.trim() : '',
  };

  const shopRecipient = process.env.SHOP_NOTIFICATION_EMAIL || 'placed.sj@outlook.com';
  const web3formsKey = process.env.WEB3FORMS_KEY;
  let dispatched = false;

  if (web3formsKey) {
    try {
      const mailRes = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: web3formsKey,
          subject: `[PLACED OUTDOOR] Direct Inquiry — ${cleanLead.product || 'Custom Build'} (${cleanLead.location || 'NB'})`,
          from_name: 'PLACED OUTDOOR Site Inquiry',
          name: cleanLead.name,
          email: cleanLead.email,
          replyto: cleanLead.email,
          message: `Product: ${cleanLead.product}\nLocation: ${cleanLead.location}\n\n${cleanLead.message}`,
        }),
      });
      const mailJson = await mailRes.json().catch(() => ({}));
      dispatched = Boolean(mailRes.ok && mailJson.success);
    } catch {
      dispatched = false;
    }
  }

  return Response.json({
    ok: true,
    lead: cleanLead,
    recipient: shopRecipient,
    dispatched,
  });
}
