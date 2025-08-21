export default async function handler(req, res) {
    const { id } = req.query || {};
    if (!id) return res.status(400).send('Missing id');
  
    let payload;
    try {
      const json = Buffer.from(id, 'base64url').toString('utf8');
      payload = JSON.parse(json);
    } catch {
      return res.status(400).send('Invalid id');
    }
  
    const fields = [
      'key','txnid','amount','productinfo','firstname','email','phone',
      'surl','furl','curl','hash'
    ];
    const inputs = fields
      .map(k => `<input type="hidden" name="${k}" value="${String(payload[k] ?? '')}" />`)
      .join('\n');
  
    const action = process.env.PAYU_ENDPOINT || 'https://test.payu.in/_payment';
  
    const html = `
  <!DOCTYPE html>
  <html>
  <head><meta charset="utf-8"><title>Redirecting to PayU</title></head>
  <body onload="document.forms[0].submit();">
    <p>Redirecting to PayU...</p>
    <form method="post" action="${action}">
      ${inputs}
    </form>
  </body>
  </html>`;
  
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  }
  