# Poste Manager

A responsive shipment dashboard built with Node.js, Express, HTML, CSS and vanilla JavaScript. The interface uses the requested primary color `#015957`.

## Features

- Dashboard overview and session activity
- Create shipment form based on the JSON structure supplied for `POST /shipment`
- Dynamic package rows; `numberPiece` is generated from the number of package rows
- Tracking lookup and event timeline for the supplied `Events` response format
- Bordereau lookup by Piece ID
- Server-side API proxy so credentials are not exposed in browser JavaScript
- Render deployment configuration

## Requirements

- Node.js 18 or newer
- Access to the Poste Tunisienne MyShip API

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Open <http://localhost:3000>.

## Environment variables

- `PORT`: local/server port (default `3000`)
- `POSTE_API_BASE_URL`: defaults to `https://myship.poste.tn/brp-v4/api/ipost`
- `POSTE_API_TOKEN`: optional Bearer token, only if required by your API account
- `POSTE_API_KEY`: optional `x-api-key`, only if required by your API account

Do not commit `.env` or share credentials. The authentication method and required headers have not yet been confirmed; adjust the request interceptor in `services/posteApi.js` if Poste Tunisienne uses cookies or a different authentication scheme.

## API routes exposed by this app

| App route | Method | Upstream API |
|---|---|---|
| `/api/shipment` | POST | `/shipment` |
| `/api/bordereau/:pieceId` | GET | `/bordereauPiece/:pieceId` |
| `/api/track?num=...` | GET | `/track?num=...` |
| `/api/health` | GET | Local server health only |

## Important API notes

- The shipment form currently builds the request using the fields and example values supplied in the conversation.
- The customs annex is prefilled with the example `Certificat d'origine` document. Confirm whether this is required for every shipment and whether users need to add multiple annexes or customs line items.
- The dashboard's delivered/in-transit counters are browser-session counters based on tracking lookups, not totals queried from a Poste Tunisienne reporting endpoint.
- A successful `/api/health` response confirms only that this Node server is running. It does not test authentication or connectivity to the upstream API.
- Upstream API responses and errors are passed back by the server; inspect the returned error details when testing against your account.

## Deploy to Render

1. Push this folder to a Git repository.
2. Create a new Render Web Service from that repository. Render can use `render.yaml`.
3. Add `POSTE_API_TOKEN` or other required credentials in Render's Environment settings if applicable.
4. Deploy and open the service URL.

## Before production

Confirm the API authentication method, required headers, allowed origins/rate limits, and the exact required/optional fields with Poste Tunisienne. Test shipment creation with non-sensitive test data before using live customer information.
