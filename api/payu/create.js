import crypto from 'crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end('Method Not Allowed');

  const {
    amount = 99,
    productinfo = 'Test product',
    firstname = 'Test',
    email = 'test@example.com',
    phone = '9999999999',
    txnid
  } = req.body || {};

  const key = process.env.PAYU_KEY;
  const salt = process.env.PAYU_SALT;
  const baseUrl = process.env.BASE_URL;

  if (!key || !salt || !baseUrl) {
    return res.status(500).json({ error: 'Server not configured' });
  }

  const _txnid = txnid || 'TXN' + Date.now();
  const amountStr = Number(amount).toFixed(2);

  // sha512(key|txnid|amount|productinfo|firstname|email|||||||||||salt)
  const udf = Array(10).fill('');
  const str = [key, _txnid, amountStr, productinfo, firstname, email, ...udf, salt].join('|');
  const hash = crypto.createHash('sha512').update(str).digest('hex');

  const surl = `${baseUrl}/api/payment/success`;
  const furl = `${baseUrl}/api/payment/failure`;

  // Build a compact payload for the redirect step
  const payload = {
    key, txnid: _txnid, amount: amountStr, productinfo, firstname, email, phone,
    surl, furl, curl: furl, hash
  };
  const json = JSON.stringify(payload);
  const b64 = Buffer.from(json).toString('base64url');

  const redirectUrl = `/api/payu/redirect?id=${b64}`;
  return res.status(200).json({ redirectUrl });
}
