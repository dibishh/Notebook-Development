# Notebook — AI-Powered Notebook Web App (MERN)

A production-grade notebook app with JWT auth, folders/tags, full-text search,
an AI Smart Assistant (Google Gemini), a Knowledge Graph of backlinked notes,
password-protected share links, and a mock Stripe/PayPal-style tier upgrade.

## 1. Project Structure

```
notebook-app/
├── server/      Express + MongoDB API
└── client/      React (Vite) + Tailwind frontend
```

## 2. Prerequisites

- Node.js 18+
- A MongoDB instance (local, or a free MongoDB Atlas cluster)
- A Google Gemini API key (https://ai.google.dev) for AI features

## 3. Backend Setup

```bash
cd server
npm install
cp .env.example .env
# Edit .env and fill in MONGO_URI, JWT_SECRET, JWT_REFRESH_SECRET, GEMINI_API_KEY
npm run dev        # starts on http://localhost:5000
```

Required env vars (see `.env.example`):

| Var | Description |
|---|---|
| `PORT` | API port (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` / `JWT_REFRESH_SECRET` | Long random strings for signing tokens |
| `GEMINI_API_KEY` | Google Gemini API key |
| `CLIENT_URL` | Frontend origin, used for CORS + share links |

## 4. Frontend Setup

```bash
cd client
npm install
npm run dev         # starts on http://localhost:5173
```

The Vite dev server proxies `/api/*` to `http://localhost:5000` (see `vite.config.js`),
so no extra env config is needed in development.

## 5. Feature Overview

- **Auth**: JWT access token (15 min) + refresh token (7 days), both in HTTP-only
  cookies. Axios auto-refreshes on 401 and retries the original request.
- **Notes**: Rich text/markdown-ish content, tags, folders, pin/archive, full-text
  search via a MongoDB text index on `title` + `plainText` + `tags`.
- **Auto-save**: Editor debounces changes and saves 2s after the user stops typing,
  with a live "Saving... / Saved / Offline" indicator.
- **AI Assistant** (Premium only): Summarize, extract action items, fix grammar,
  generate flashcards — all via `@google/genai` on the backend.
- **Knowledge Graph** (Premium only): Notes linked via `[[Note Title]]` syntax are
  rendered as a connected graph using React Flow.
- **Sharing**: Toggle a note public to get a share link (`/shared/:token`),
  optionally protected with a password (hashed with bcrypt, never stored in plaintext).
- **Tiers**: Free users are capped at 15 active notes; Premium is unlocked via a
  mock checkout endpoint (`POST /api/payment/checkout`) — swap this for real Stripe
  Checkout Sessions + webhooks before going to production.

## 6. Deployment

### Backend (Render)
1. Push `server/` to a GitHub repo (or the whole monorepo with `server` as the root directory).
2. Create a new Render Web Service, root directory `server`, build command `npm install`, start command `npm start`.
3. Add all `.env` vars from `.env.example` in Render's Environment settings.
4. Set `CLIENT_URL` to your deployed frontend URL, and `NODE_ENV=production`.

### Database (MongoDB Atlas)
1. Create a free M0 cluster at https://cloud.mongodb.com.
2. Add your Render service's outbound IP (or `0.0.0.0/0` for simplicity) to Network Access.
3. Create a database user and copy the connection string into `MONGO_URI`.

### Frontend (Vercel)
1. Import the repo into Vercel, root directory `client`.
2. Build command `npm run build`, output directory `dist`.
3. Add an environment variable or `vercel.json` rewrite so `/api/*` proxies to your
   Render backend URL in production (Vite's dev proxy only applies locally).

## 7. Security Notes for Production

- Rotate `JWT_SECRET` / `JWT_REFRESH_SECRET` and never commit `.env`.
- Move the mock payment upgrade logic into a verified webhook handler once you
  integrate real Stripe/PayPal, rather than trusting a client-triggered POST.
- Tighten CORS to the exact deployed frontend origin.
- Consider adding request body size limits and stricter rate limiting per-route
  in production traffic.
