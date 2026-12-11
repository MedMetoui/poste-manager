require('dotenv').config();
const path = require('path');
const { randomUUID } = require('crypto');
const express = require('express');
const helmet = require('helmet');
const { createShipment, getBordereau, trackShipment } = require('./services/posteApi');

const app = express();
app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '1mb' }));
app.use((req, res, next) => {
  req.requestId = randomUUID();
  res.setHeader('X-Request-ID', req.requestId);
  next();
});
app.use(express.static(path.join(__dirname, 'public')));

// Log upstream diagnostics to Render without logging request bodies or credentials.
function sendApiError(res, error, requestId, operation) {
  const upstreamStatus = error.response?.status ?? null;
  const code = error.code || null;
  const timedOut = code === 'ECONNABORTED' || code === 'ETIMEDOUT';
  const status = upstreamStatus || (timedOut ? 504 : 502);
  const rawData = error.response?.data;
  const details = typeof rawData === 'string'
    ? rawData.slice(0, 2000)
    : (rawData && typeof rawData === 'object' ? rawData : null);

  console.error('[Poste API error]', JSON.stringify({
    requestId,
    operation,
    message: error.message,
    code,
    upstreamStatus,
    upstreamUrl: error.config?.baseURL
      ? `${error.config.baseURL}${error.config.url || ''}`
      : (error.config?.url || null),
    upstreamMethod: error.config?.method || null,
    upstreamResponse: details
  }));

  let message;
  if (upstreamStatus === 401 || upstreamStatus === 403) {
    message = 'Poste API authentication or permission failed. Check the credentials and required headers configured on Render.';
  } else if (upstreamStatus) {
    message = `Poste API returned HTTP ${upstreamStatus}. Check the upstream response in Render logs.`;
  } else if (timedOut) {
    message = 'Poste API request timed out. The Poste service may be slow or unreachable.';
  } else {
    message = 'Could not connect to the Poste API. Check Render logs, DNS/network access, and API configuration.';
  }

  return res.status(status).json({
    success: false,
    message,
    requestId,
    upstreamStatus,
    code
  });
}

app.get('/api/health', (_req, res) => {
  res.json({ success: true, app: 'Poste Manager' });
});

app.post('/api/shipment', async (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ success: false, message: 'A JSON shipment payload is required.' });
  }
  try {
    const data = await createShipment(req.body);
    return res.json({ success: true, data });
  } catch (error) {
    return sendApiError(res, error, req.requestId, 'create shipment');
  }
});

app.get('/api/bordereau/:pieceId', async (req, res) => {
  const pieceId = String(req.params.pieceId || '').trim();
  if (!pieceId) return res.status(400).json({ success: false, message: 'Piece ID is required.' });
  try {
    const data = await getBordereau(pieceId);
    return res.json({ success: true, data });
  } catch (error) {
    return sendApiError(res, error, req.requestId, 'get bordereau');
  }
});

app.get('/api/track', async (req, res) => {
  const num = String(req.query.num || '').trim();
  if (!num) return res.status(400).json({ success: false, message: 'Tracking number is required.' });
  try {
    const data = await trackShipment(num);
    return res.json({ success: true, data });
  } catch (error) {
    return sendApiError(res, error, req.requestId, 'track shipment');
  }
});

app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`Poste Manager running on port ${port}`));
