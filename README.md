# Velvet Cake AI

18+ AI companion app for Android by LenstedReal. English / Türkçe. No sign-up: each phone gets an anonymous guest profile with a fair-use budget that refills every 24 hours.

| Part | Where | Hosted on |
| --- | --- | --- |
| App (Expo, React Native) | `app/`, `src/`, `assets/` | built into an APK by GitHub Actions |
| Server (FastAPI) | `backend/`, `render.yaml` | Render |
| Database | — | MongoDB Atlas |
| Download and policy pages | `site/`, `vercel.json` | Vercel |

## Build
```
sh scripts/setup.sh    # installs the packages that match Expo SDK 58
npm run check          # bundles the app once to catch mistakes before pushing
```
Every push to `main` runs `.github/workflows/android.yml`, which builds the APK (package `com.lenstedreal.velvetai`) and publishes it under **Releases → Latest APK**.

Optional repository secrets:
- `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD` (and `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`) — sign the APK with your own key.
- `APK_REPO_TOKEN` — also publish the APK to the public repository `LenstedReal/velvetcakeai-apk` (needed for the download page when this repository is private).

## Server settings (Render → Environment)
| Name | Needed | Meaning |
| --- | --- | --- |
| `MONGODB_URI` | yes | MongoDB Atlas connection string |
| `OPENROUTER_API_KEY` | yes | chat replies |
| `JWT_SECRET` | recommended | any long random text (Render generates it) |
| `MONGODB_DB` | no | database name, default `velvet` |
| `OPENROUTER_MODEL`, `OPENROUTER_FALLBACK_MODEL` | no | chat models |
| `LIMIT_WINDOW_HOURS`, `LIMIT_MESSAGES`, `LIMIT_IMAGES`, `LIMIT_VOICE`, `LIMIT_CHARACTERS` | no | fair-use budget, defaults 24 / 60 / 8 / 20 / 3 |
| `ADS_ENABLED` | no | `0` hides the ad banner in the app |
| `EXOCLICK_ZONE_ID`, `AD_WIDTH`, `AD_HEIGHT`, `AD_HTML` | no | change the banner without a new APK |

Health check: `https://velvetcakeai-api.onrender.com/api/health`
