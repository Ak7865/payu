export default async function handler(req, res) {
    // On failure/cancel, send user back to the payment page
    res.setHeader('Location', '/');
    return res.status(302).end();
  }
  