# 🌐 Geopolitical Intelligence Dashboard

AI-powered geopolitical analysis for journalists and researchers. 24 global hotspots, 4 analysis modes, PDF briefing export, region comparison.

## Features

- **24 Hotspot Regions** — Gaza, Ukraine, Taiwan Strait, Sudan, and 20 more
- **4 Analysis Modes** — Conflict Risk, Diplomacy Shifts, Economic Warfare, Military Activity
- **Compare Mode** — Two regions side by side
- **PDF Briefing Export** — Professional reports for sharing
- **Demo + Live Mode** — Works instantly with demo data; toggle Live for real-time AI analysis

## Deploy to Vercel (5 minutes, free)

### Step 1: Upload to GitHub
1. Go to [github.com/new](https://github.com/new), create repo named `geopolitical-intel-dashboard`
2. On the repo page, click **"uploading an existing file"**
3. Drag ALL files from this folder into the upload area
4. Click **Commit changes**

### Step 2: Deploy on Vercel
1. Go to [vercel.com](https://vercel.com), sign in with GitHub
2. Click **Add New → Project**
3. Select `geopolitical-intel-dashboard` from the list
4. Click **Deploy** — wait ~60 seconds
5. You'll get a live URL like `geopolitical-intel-dashboard.vercel.app`

### Step 3: Enable Live AI Mode (optional)
1. Get an API key from [console.anthropic.com](https://console.anthropic.com)
2. In Vercel: go to your project → **Settings** → **Environment Variables**
3. Add: Name = `ANTHROPIC_API_KEY`, Value = your key
4. Click **Save**, then go to **Deployments** → click the `⋯` menu → **Redeploy**
5. Now the "LIVE" toggle in the dashboard will work with real-time news search

## Project Structure

```
├── api/
│   └── analyze.js       ← Serverless function (keeps API key secret)
├── src/
│   ├── App.jsx           ← Main dashboard
│   └── main.jsx          ← React entry
├── index.html
├── package.json
├── vercel.json           ← Vercel build config (fixes 404 errors)
└── vite.config.js
```

## How It Works

**Demo mode:** Pre-built intelligence data for 4 detailed regions (Gaza, Ukraine, Taiwan, Sudan) + generated data for the other 20. Loads instantly.

**Live mode:** The dashboard calls `/api/analyze` → the serverless function calls the Anthropic API with web search enabled → Claude searches real news → returns structured analysis. Takes 15-30 seconds but uses live data.

The serverless function (`api/analyze.js`) ensures your API key never reaches the browser.

## Local Development

```bash
npm install
npm run dev
```

For live mode locally, create a `.env` file:
```
ANTHROPIC_API_KEY=sk-ant-...
```

Then install the Vercel CLI to run serverless functions locally:
```bash
npm i -g vercel
vercel dev
```

## License

MIT
