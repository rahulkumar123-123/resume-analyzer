# AI Resume Analyzer

An AI-powered resume analyzer and ATS scorer. Upload a resume (PDF) and a job
description, and get back category scores — ATS fit, tone, content, structure,
and skills match — along with actionable, specific feedback. Scoring is done by
Claude via vision input on the *rendered* resume image, so layout and formatting
are taken into account the way an actual ATS or recruiter would see them, not
just the raw extracted text.

## Features

- 📄 Upload a resume PDF alongside a target job description
- 🎯 Category-level scoring: ATS fit, tone, content, structure, skills match
- 💡 Actionable, specific improvement tips per category (not generic advice)
- 🖼️ Vision-based analysis — Claude reads the resume as an image, so formatting
  and layout issues that hurt ATS parsing are actually caught
- 🔐 Secure auth with short-lived access tokens + httpOnly refresh cookies
- ☁️ Resume PDFs and thumbnails stored in Cloudflare R2, not the app server

## How it works

1. User uploads a resume PDF + pastes a job description
2. The PDF is rendered to an image client-side and uploaded to Cloudflare R2
3. The server sends the rendered image (via Claude's vision input) along with
   the job description to the Anthropic API
4. Claude returns structured category scores and tips, which are persisted and
   displayed on the results page

## Tech Stack

| Layer     | Tech |
|-----------|------|
| Client    | React + Vite + TypeScript + Tailwind + Zustand + React Router |
| Server    | Express + TypeScript + Prisma + PostgreSQL |
| Storage   | Cloudflare R2 (S3-compatible) — PDF + thumbnail |
| AI        | Anthropic API (Claude, vision input) |
| Auth      | JWT access + refresh tokens, bcrypt password hashing |

## Architecture notes

- **Token handling:** access tokens live in memory (Zustand store), refresh
  tokens are set as httpOnly cookies. This avoids exposing tokens to
  `localStorage`/`sessionStorage`, which sidesteps a common XSS token-theft
  vector.
- **Why image input over text extraction:** `server/src/services/ai.service.ts`
  sends the *rendered* resume image rather than extracted text, since a
  resume's formatting, whitespace, and layout materially affect how ATS
  systems and recruiters parse it. Text extraction alone would lose that
  signal.
- **Secrets stay server-side:** API keys and DB credentials are never exposed
  to the client — all Anthropic and R2 calls happen from the Express server.

## Project structure

```
resume-analyzer/
├── client/     # React frontend (pages / components / store / api)
└── server/     # Express API + Prisma (routes / controllers / services)
```

See each folder's internals for routes/controllers/services (server) and
pages/components/store/api (client).

## Getting started

### 1. Database

Spin up a free Postgres instance on [Neon](https://neon.tech) or
[Supabase](https://supabase.com) and grab the connection string.

### 2. Cloudflare R2

Create a bucket in [Cloudflare R2](https://dash.cloudflare.com) (free tier
gives you 10GB). Create an API token with R2 read/write access, then enable
public access on the bucket (or attach a custom domain) so uploaded
images/PDFs can be served back to the client.

### 3. Anthropic API key

Grab a key from [console.anthropic.com](https://console.anthropic.com).

### 4. Environment variables

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Fill in `server/.env` with your DB, R2, and Anthropic credentials. Generate
random JWT secrets with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Use separate generated values for `JWT_ACCESS_SECRET` and
`JWT_REFRESH_SECRET`.

### 5. Install & run

```bash
# from repo root
npm install --workspaces

# set up the database schema
cd server
npx prisma migrate dev --name init

# run both apps (two terminals, from repo root)
npm run dev --workspace=server
npm run dev --workspace=client
```

- Client: http://localhost:5173
- Server: http://localhost:4000

## Deployment

**Client** — push to GitHub, import into [Vercel](https://vercel.com), set the
root directory to `client`, and add `VITE_API_URL` pointing at your deployed
backend.

**Server** — deploy to [Render](https://render.com) or
[Railway](https://railway.app) using the included `Dockerfile` (or the
platform's native Node.js build). Set every variable from `.env.example` in
the platform's dashboard, then run:

```bash
npx prisma migrate deploy
```

after the first deploy to apply the schema.

> **Note on Render + Prisma:** if you're deploying on Render with Docker, make
> sure `schema.prisma` includes
> `binaryTargets = ["native", "debian-openssl-3.0.x"]` and that the
> Dockerfile installs OpenSSL (`apt-get install -y openssl`). Skipping this
> causes an OpenSSL version mismatch at runtime that only shows up in
> production, not locally.

