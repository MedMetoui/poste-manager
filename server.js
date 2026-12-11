require('dotenv').config();
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const { createShipment, getBordereau, trackShipment } = require('./services/posteApi');

const app = express();
app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

function sendApiError(res, error) {
  const status = error.response?.status || (error.code === 'ECONNABORTED' ? 504 : 502);
  const upstream = error.response?.data;
  const message = typeof upstream === 'string'
    ? upstream
    : upstream?.message || upstream?.title || error.message || 'Poste API request failed';
  res.status(status).json({ success: false, message, details: upstream || null });
}

app.get('/api/health', (_req, res) => res.json({ success: true, app: 'Poste Manager' }));

app.post('/api/shipment', async (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ success: false, message: 'A JSON shipment payload is required.' });
  }
  try {
    const data = await createShipment(req.body);
    res.json({ success: true, data });
  } catch (error) { sendApiError(res, error); }
});

app.get('/api/bordereau/:pieceId', async (req, res) => {
  const pieceId = String(req.params.pieceId || '').trim();
  if (!pieceId) return res.status(400).json({ success: false, message: 'Piece ID is required.' });
  try {
    const data = await getBordereau(pieceId);
    res.json({ success: true, data });
  } catch (error) { sendApiError(res, error); }
});

app.get('/api/track', async (req, res) => {
  const num = String(req.query.num || '').trim();
  if (!num) return res.status(400).json({ success: false, message: 'Tracking number is required.' });
  try {
    const data = await trackShipment(num);
    res.json({ success: true, data });
  } catch (error) { sendApiError(res, error); }
});

app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`Poste Manager running at http://localhost:${port}`));
