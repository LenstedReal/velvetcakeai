# Velvet Cake AI

18+ AI companion app by LenstedReal. English / Türkçe. No sign-up: every device gets an anonymous guest account, with fair-use limits per 24 h.

- **App** — Expo (React Native) in `app/` and `src/`. Runs as an Android APK and as a website.
- **Server** — FastAPI in `backend/`, hosted on Render (`render.yaml`). The app talks to it directly (`src/config.js`).
- **Database** — MongoDB Atlas (`MONGODB_URI`).

## Server (Render + MongoDB Atlas)
1. MongoDB Atlas: create a free cluster, a database user, allow access from anywhere (0.0.0.0/0), copy the connection string.
2. Render: New → Blueprint → pick this repo. Fill in `MONGODB_URI` and `OPENROUTER_API_KEY`.
3. Open `https://<service>.onrender.com/api/health` → `"database": "mongodb"`, `"characters": 15`.
4. If the address is not `https://velvetcakeai-api.onrender.com`, put the real one in `src/config.js`.

## App
```
sh scripts/setup.sh          # installs the Expo SDK 58 packages
npm run build:web            # optional: check the web build locally
```
Every push to `main` runs `.github/workflows/android.yml`, which builds the APK (package `com.lenstedreal.velvetai`) and publishes it under **Releases → Latest APK**.
