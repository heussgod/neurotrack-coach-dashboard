# NeuroTrack Coach Dashboard

Coach-facing BE428 prototype for cumulative head-impact exposure monitoring in collegiate soccer.

This app is built as a polished demo and MVP front end for a wearable prototype workflow using an ESP32 + BNO055 IMU. It is intentionally non-diagnostic and framed as a decision-support tool for coaches during and after sessions.

## What it does

- Upload-first homepage with drag-and-drop intake for CSV, JSON, and other session files
- Coach-facing analysis summary showing surfaced athletes, higher-confidence events, and parser readiness
- Live-style session dashboard with ranked athlete monitoring, exposure trend, alerts, and action area
- Athlete detail pages with event timeline, direction mix, and cumulative load trend
- Session summary page for presentation-ready recap and export

## Product framing

- Not a concussion diagnosis product
- Built for cumulative exposure tracking and coach review
- Uses cautious language such as `Monitor` and `Review Recommended`

## Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Framer Motion
- Recharts
- Lucide React

## Run locally

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Validation

```bash
npm run lint
npm run build
```

## Main routes

- `/` upload-first landing and intake experience
- `/dashboard` coach dashboard
- `/athletes/[playerId]` athlete detail
- `/session-summary` session recap

## Project structure

- `app/page.tsx` upload-first homepage
- `app/dashboard/page.tsx` dashboard route
- `app/athletes/[playerId]/page.tsx` athlete detail route
- `app/session-summary/page.tsx` session summary route
- `components/neurotrack/analysis-dropzone.tsx` drag-and-drop file intake UI
- `components/neurotrack/dashboard-view.tsx` main coach dashboard composition
- `components/neurotrack/athlete-detail-view.tsx` athlete detail experience
- `components/neurotrack/session-summary-view.tsx` summary experience
- `lib/neurotrack-data.ts` mock session, athlete, and event data
- `lib/session-upload-analysis.ts` client-side upload parsing and intake analysis

## Deployment

This project is configured to deploy cleanly on Vercel.

Production URL:

- [https://orbita-nine-eta.vercel.app](https://orbita-nine-eta.vercel.app)
