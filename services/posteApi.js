const axios = require("axios");

const posteApi = axios.create({
  baseURL: "https://myship.poste.tn/brp-v4/api/ipost",
  timeout: 30000,
  headers: {
    Authorization: process.env.POSTE_API_TOKEN,
    Accept: "application/json"
  }
});

api.interceptors.request.use((config) => {
  if (process.env.POSTE_API_TOKEN) {
    config.headers.Authorization = `Bearer ${process.env.POSTE_API_TOKEN}`;
  }
  if (process.env.POSTE_API_KEY) {
    config.headers['x-api-key'] = process.env.POSTE_API_KEY;
  }
  return config;
});

async function createShipment(payload) {
  const response = await api.post('/shipment', payload);
  return response.data;
}

async function getBordereau(pieceId) {
  const response = await api.get(`/bordereauPiece/${encodeURIComponent(pieceId)}`);
  return response.data;
}

async function trackShipment(num) {
  const response = await api.get('/track', { params: { num } });
  return response.data;
}

module.exports = posteApi;
