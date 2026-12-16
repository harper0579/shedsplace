import {
  calcQuote,
  BASE_PRICES,
  PAYMENT_METHODS,
  getTargetSetupDate,
} from '../../../lib/pricing';
import {
  BUILD_OPTIONS,
  getBuilderLists,
  formatOrderDispatch,
} from '../../../lib/catalog';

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
  const {
    size,
    productId = '',
    base,
    options,
    delivery,
    qty,
    customer,
    productName,
    selectedOptionIds = [],
    deliveryLabel = '',
    paymentMethod = 'etransfer',
    agreedToPrice,
    notes = '',
  } = body || {};

  if (typeof base !== 'number' || !Number.isFinite(base) || base < 0) {
    errors.push('base must be a number.');
  }
  if (typeof options !== 'number' || !Number.isFinite(options) || options < 0) {
    errors.push('options must be a number.');
  }
  if (typeof delivery !== 'number' || !Number.isFinite(delivery) || delivery < 0) {
    errors.push('delivery must be a number.');
  }
  if (
    typeof qty !== 'number' ||
    !Number.isFinite(qty) ||
    qty < 1 ||
    !Number.isInteger(qty)
  ) {
    errors.push('qty must be a whole number of 1 or more.');
  }
  if (typeof size !== 'string' || !(size in BASE_PRICES)) {
    errors.push(
      'size must be a known size (8x10, 10x12, 10x16, 12x16, 18x10-full-station).'
    );
  }

  const isFullCheckout = Boolean(customer);
  const validPayment = PAYMENT_METHODS.find((m) => m.id === paymentMethod);

  if (isFullCheckout) {
    if (typeof customer.name !== 'string' || !customer.name.trim()) {
      errors.push('Customer full name is required.');
    }
    if (
      typeof customer.email !== 'string' ||
      !EMAIL_RE.test(customer.email.trim())
    ) {
      errors.push('A valid customer email address is required.');
    }
    if (!agreedToPrice) {
      errors.push('Please confirm agreement to the total CAD price and 30% deposit terms.');
    }
    if (!validPayment) {
      errors.push('Select Interac E-Transfer or Cash as your deposit method.');
    }
  }

  if (errors.length) {
    return Response.json({ ok: false, errors }, { status: 400 });
  }

  const quote = calcQuote({ base, options, delivery, qty });
  const orderNo = `PO-${Math.floor(1050 + Math.random() * 8900)}`;
  const setupTargetDate = getTargetSetupDate();
  const safeOptionIds = Array.isArray(selectedOptionIds)
    ? selectedOptionIds.filter((id) => typeof id === 'string')
    : [];
  const optionNames = safeOptionIds.map(
    (id) => BUILD_OPTIONS.find((o) => o.id === id)?.name || id
  );
  const { materials, cuts } = getBuilderLists({
    sizeId: size,
    productId: typeof productId === 'string' ? productId : '',
    selectedOptionIds: safeOptionIds,
  });

  const paymentMethodLabel = validPayment ? validPayment.label : 'Interac E-Transfer';
  const dispatch = formatOrderDispatch({
    orderNo,
    customerName: isFullCheckout ? customer.name.trim() : 'Walk-in Estimate',
    customerEmail: isFullCheckout ? customer.email.trim() : '',
    location: isFullCheckout ? String(customer.location || 'Quispamsis').trim() : 'Quispamsis',
    productName: typeof productName === 'string' && productName.trim() ? productName.trim() : size,
    optionNames,
    deliveryLabel: String(deliveryLabel || ''),
    qty,
    paymentMethodLabel,
    quote,
    materials,
    cuts,
    notes: typeof notes === 'string' ? notes.trim() : '',
    setupTargetDate,
  });

  const shopRecipient = process.env.SHOP_NOTIFICATION_EMAIL || 'placed.sj@outlook.com';
  const web3formsKey = process.env.WEB3FORMS_KEY;
  let emailResult;

  if (isFullCheckout && web3formsKey) {
    try {
      const mailRes = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: web3formsKey,
          subject: dispatch.ownerEmailSubject,
          from_name: 'PLACED OUTDOOR Order Portal',
          name: customer.name.trim(),
          email: customer.email.trim(),
          replyto: customer.email.trim(),
          message: dispatch.ownerEmailBody,
        }),
      });
      const mailJson = await mailRes.json().catch(() => ({}));
      if (mailRes.ok && mailJson.success) {
        emailResult = {
          configured: true,
          sent: true,
          recipient: shopRecipient,
          status: `Build request, hardware material list & builder cut sheet emailed to ${shopRecipient}.`,
        };
      } else {
        emailResult = {
          configured: true,
          sent: false,
          recipient: shopRecipient,
          status: `Build request prepared for ${shopRecipient}, but automated mail relay returned an error. Forward the ready lists below.`,
        };
      }
    } catch {
      emailResult = {
        configured: true,
        sent: false,
        recipient: shopRecipient,
        status: `Build request prepared for ${shopRecipient}, but mail relay could not be reached. Forward the ready lists below.`,
      };
    }
  } else {
    emailResult = {
      configured: Boolean(web3formsKey),
      sent: false,
      recipient: shopRecipient,
      status: web3formsKey
        ? `Ready to email the build request to ${shopRecipient}.`
        : `Build request recorded. Confirm the 30% deposit with the shop by Interac E-Transfer or Cash. Copy or forward the hardware store & builder lists below (add WEB3FORMS_KEY on server to auto-email ${shopRecipient}).`,
    };
  }

  return Response.json({
    ok: true,
    orderNo,
    setupTargetDate,
    paymentMethod: paymentMethodLabel,
    quote: { size, base, options, delivery, qty, ...quote },
    materials,
    cuts,
    dispatch,
    email: emailResult,
  });
}
