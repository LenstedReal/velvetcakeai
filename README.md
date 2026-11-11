# Velvet Cake AI

18+ AI companion app by LenstedReal. Expo (React Native) app that runs on the web today and can become an APK later; FastAPI backend in `backend/`, served on Vercel from `api/index.py`. English / Türkçe. No sign-up: every device gets an anonymous guest account. Fair-use limits per 24 h keep the AI costs under control.

## First-time setup (Termux or PC)
```
sh scripts/setup.sh          # installs the Expo SDK 58 packages
npx expo export -p web       # optional: check the web build locally
```
Commit `package.json` and `package-lock.json` after setup.

## Vercel
`vercel.json` builds the Expo web app (`dist/`) and deploys the Python API.
Environment variables: `DATABASE_URL` (Neon), `OPENROUTER_API_KEY`, `JWT_SECRET`.
Optional limits: `LIMIT_WINDOW_HOURS`, `LIMIT_MESSAGES`, `LIMIT_IMAGES`, `LIMIT_VOICE`, `LIMIT_CHARACTERS`.
Check `/api/health` after deploying: `"database": "postgres"`, `"characters": 15`.

## Phone app (later)
Set `EXPO_PUBLIC_API_URL` to the site address, then build an APK with EAS (`npx eas build -p android --profile preview`).
