// POST /api/lead — validates a lead, echoes it back.
// Pre-pre-pro: nothing is stored and no email is sent.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, errors: ['Request body must be valid JSON.'] }, { status: 400 });
  }
  const errors = [];
  const { name, email, message } = body || {};
  if (typeof name !== 'string' || !name.trim()) errors.push('name is required.');
  if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) errors.push('email must look like a valid email address.');
  if (typeof message !== 'string' || !message.trim()) errors.push('message is required.');
  if (errors.length) return Response.json({ ok: false, errors }, { status: 400 });

  return Response.json({ ok: true, lead: { name: name.trim(), email: email.trim(), message: message.trim(), location: body.location || '', product: body.product || '' } });
}
