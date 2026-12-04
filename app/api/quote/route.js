import { calcQuote, BASE_PRICES } from '../../../lib/pricing';

// POST /api/quote — validates a quote, returns the computed quote.
// Pre-pre-pro: no email is sent and nothing is stored. The email field
// says so honestly when EMAIL_API_KEY is absent.
export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, errors: ['Request body must be valid JSON.'] }, { status: 400 });
  }
  const errors = [];
  const { size, base, options, delivery, qty } = body || {};
  if (typeof base !== 'number' || !Number.isFinite(base) || base < 0) errors.push('base must be a number.');
  if (typeof options !== 'number' || !Number.isFinite(options) || options < 0) errors.push('options must be a number.');
  if (typeof delivery !== 'number' || !Number.isFinite(delivery) || delivery < 0) errors.push('delivery must be a number.');
  if (typeof qty !== 'number' || !Number.isFinite(qty) || qty < 1 || !Number.isInteger(qty)) errors.push('qty must be a whole number of 1 or more.');
  if (typeof size !== 'string' || !(size in BASE_PRICES)) errors.push('size must be a known size (8x10, 10x12, 10x16, 12x16, 18x10-full-station).');
  if (errors.length) return Response.json({ ok: false, errors }, { status: 400 });

  const quote = calcQuote({ base, options, delivery, qty });
  const emailConfigured = Boolean(process.env.EMAIL_API_KEY);
  return Response.json({
    ok: true,
    quote: { size, base, options, delivery, qty, ...quote },
    email: emailConfigured
      ? { configured: true, status: 'Email configured — sending is wired in the full build.' }
      : { configured: false, status: 'Email not configured — no email was sent. Quote computed only; wire EMAIL_API_KEY in Vercel to enable email.' },
  });
}
