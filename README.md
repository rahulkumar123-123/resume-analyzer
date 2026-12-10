# Resumind: AI resume analyzer

Upload a resume (PDF or Word), paste a job description, and get five category scores, matched and
missing keywords, line-by-line rewrites and tips.

**Features:** landing page and pricing, Google and email sign-in, dashboard, history with search,
settings (name, password, delete account), monthly free limit, private file storage.

**Stack:** React, Vite, TypeScript, Tailwind, Zustand · Express, Prisma, PostgreSQL · Gemini or Claude API · Cloudflare R2 (optional)

## Run it on your computer

You need Node 20+, a PostgreSQL database (free on [Neon](https://neon.tech)) and one AI key:
a free [Gemini API key](https://aistudio.google.com) (no card; low daily limits, and Google may use
free-tier data to improve its products) or an [Anthropic API key](https://console.anthropic.com) with credits.

```bash
npm install
cp server/.env.example server/.env      # then fill it in
cd server
npx prisma migrate deploy
npx prisma generate
cd ..
npm run dev:server                       # terminal 1
npm run dev:client                       # terminal 2, then open http://localhost:5173
```

In `server/.env` you must set `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` and
`GEMINI_API_KEY` or `ANTHROPIC_API_KEY`. Make each secret with
`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
R2 is optional: without it, uploaded files are stored in the database.

**The database must be empty.** The tables changed from the first version, so create a new database
(or reset the old one, which deletes its data).

## Turn on Google sign-in

1. Open [Google Cloud Console](https://console.cloud.google.com) and create a project.
2. Under **Google Auth Platform**, fill in the app name and your email, with audience **External**.
3. Under **Clients**, create an OAuth client of type **Web application**.
4. Add **Authorized JavaScript origins**: `http://localhost:5173`, and later your Vercel URL.
5. Copy the **Client ID** into `GOOGLE_CLIENT_ID` in `server/.env` and restart the server.

No client secret or redirect URI is needed. While the Google app is in testing mode, add your own
email as a test user, and publish the app before sharing it.

If someone signs in with Google using an email that already has a password account, the accounts are
joined and the old password is removed (email ownership was never verified for it). They can set a
new one in Settings.

## Deploy

**Backend (Render, Docker, root directory `server`)**: set every variable from `server/.env.example`,
plus `NODE_ENV=production`, `TRUST_PROXY=2` and `CLIENT_URL=https://your-app.vercel.app`.
R2 is optional (leave the R2 variables out to store files in the database). The container applies database migrations when it starts.

**Frontend (Vercel, root directory `client`)**: first replace `YOUR-BACKEND.onrender.com` in
`client/vercel.json` with your Render address. Do not set `VITE_API_URL`; the rewrite keeps the
login cookie on your own domain.

If you use R2, keep public access **off** on the bucket. Files are served only to their owner.

## Not included yet

- Real payments (the Pro plan shows "Coming soon")
- Email verification and password reset by email
- A privacy policy page (Google may ask for one when you publish the sign-in app)
