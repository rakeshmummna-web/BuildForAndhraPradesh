# 30 days Techno-Intellect Challenge For Frontier Andhra Pradesh (Launch Ceremony)

Projector-ready launch ceremony website adapted from `qff-launch` for **RGUKT-AP / UCIFT**.
Redirects to **`https://build-for-andhrapradesh.vercel.app`** after the 5-second countdown finale.

## Run Locally
```bash
cd launch
npm install
npm run dev      # http://localhost:3001
```

## Deploy to Vercel
- **Root Directory:** `launch`
- **No environment variables required.**

## Customizing on Launch Day
Edit [`src/lib/launchConfig.ts`](src/lib/launchConfig.ts) to change `audioEnabled`, `countdownFrom`, `finaleHoldMs`, `targetUrl`, or any branding text.
