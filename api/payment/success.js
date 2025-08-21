import crypto from 'crypto';

export const config = {
  api: { bodyParser: { sizeLimit: '1mb' } }
};

function calcResponseHash({ salt, status, email, firstname, productinfo, amount, txnid, key }) {
  // Reverse hash sequence: sha512(salt|status|||||||||||email|firstname|productinfo|amount|txnid|key)
  const udf = Array(10).fill(''); // udf10..udf1
  const str = [salt, status, ...udf, email, firstname, productinfo, amount, txnid, key].join('|');
  return crypto.createHash('sha512').update(str).digest('hex');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end('Method Not Allowed');

  const { status, txnid, amount, productinfo, firstname, email, hash } = req.body || {};

  const key = process.env.PAYU_KEY;
  const salt = process.env.PAYU_SALT;

  if (!key || !salt) return res.status(500).send('Server not configured');

  const calc = calcResponseHash({ salt, status, email, firstname, productinfo, amount, txnid, key });

  if (hash !== calc || status !== 'success') {
    // If verification fails or status not success, return to payment page
    res.setHeader('Location', '/');
    return res.status(302).end();
  }

  // TODO: persist success using txnid and (optional) mihpayid from req.body
  res.setHeader('Location', '/success.html');
  return res.status(302).end();
}
