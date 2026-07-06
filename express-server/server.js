const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'OK', proxyTo: BACKEND_URL });
});

app.use('/api', async (req, res) => {
  try {
    const upstreamUrl = new URL(req.originalUrl, BACKEND_URL);
    const headers = { ...req.headers };

    delete headers.host;
    delete headers.connection;
    delete headers['content-length'];

    const init = {
      method: req.method,
      headers,
    };

    if (!['GET', 'HEAD'].includes(req.method) && req.body !== undefined) {
      init.body = JSON.stringify(req.body);
    }

    const backendRes = await fetch(upstreamUrl, init);
    const contentType = backendRes.headers.get('content-type') || '';
    const text = await backendRes.text();

    res.status(backendRes.status);

    if (contentType.includes('application/json')) {
      try {
        res.json(JSON.parse(text));
      } catch {
        res.send(text);
      }
      return;
    }

    res.send(text);
  } catch (error) {
    console.error('Proxy error:', error);
    res.status(502).json({
      error: 'Unable to reach the backend service.',
      details: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Express proxy listening on port ${PORT}`);
  console.log(`Forwarding /api to ${BACKEND_URL}`);
});
