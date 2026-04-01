# PackPulse — Reusable Packaging Analytics Dashboard

A production-quality MVP analytics dashboard for monitoring and optimizing a reusable packaging / cup ecosystem. Built with Next.js 16, TypeScript, Tailwind CSS, shadcn/ui, Recharts, TanStack Table, and react-leaflet.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to `/dashboard`.

## Routes

| Route        | Description                                       |
|-------------|---------------------------------------------------|
| `/dashboard` | Main dashboard with KPIs, map, tables             |
| `/borrow`    | Borrowed data analytics with chart & trends       |
| `/return`    | Return analytics (stub with placeholders)         |
| `/rewards`   | Rewards system (stub with placeholders)           |
| `/settings`  | Settings page (stub)                              |
| `/help`      | Help / support page (stub)                        |

## Mock Data

All mock data lives in **`src/lib/mock-data.ts`**. You can edit:

- **Locations** — name, coordinates, metrics (Netherlands-based), including loyalty members, non-claimed deposits, CO₂ saved
- **Metrics Registry** — 9 metric definitions with compute functions, formatters, time series, and display properties
- **Dashboard KPIs** — values, trend indicators, labels
- **Cost savings** — EUR amounts, environmental impact
- **Time series** — 7-day trend data per metric
- **Customer satisfaction** — ratings, responses, status per location
- **Map markers** — lat/lng coordinates, borrow/return type, counts

## Dashboard Features

- **Customizable KPIs** — Click the **Metrics** button (top-right) to toggle which KPI cards appear. Preferences are persisted in localStorage.
- **KPI Trend Chart** — Click any KPI card to see its weekly trend line chart with a target reference line.
- **Time Period Selector** — Pill-style buttons (Today / Last 7 Days / Last 14 Days / Last 30 Days) in the header.
- **Location Filtering** — Use the **All Locations** dropdown to filter the entire dashboard to a single location.
- **Activity Map** — Interactive heatmap with dynamic insight text showing the top return location.
- **Settings** — Toggle which locations are included/excluded from dashboard aggregations.

## Map

The app uses **react-leaflet** with **OpenStreetMap** tiles (no API key required). The map is dynamically imported to avoid SSR issues.

To switch to Mapbox GL:
1. Install `mapbox-gl` and `react-map-gl`
2. Replace the `ActivityMap` component in `src/components/dashboard/activity-map.tsx`
3. Set your token via `NEXT_PUBLIC_MAPBOX_TOKEN` env variable

## Tech Stack

- **Next.js 16** (App Router) + TypeScript
- **Tailwind CSS v4** + shadcn/ui components
- **Recharts** for line charts
- **TanStack Table** for data tables
- **react-leaflet** for interactive maps
- **lucide-react** for icons

## Project Structure

```
src/
├── app/
│   ├── (app)/              # App layout with sidebar
│   │   ├── dashboard/
│   │   ├── borrow/
│   │   ├── return/
│   │   ├── rewards/
│   │   ├── settings/
│   │   └── help/
│   ├── globals.css
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Redirects to /dashboard
├── components/
│   ├── dashboard/          # Dashboard-specific components
│   ├── layout/             # Sidebar, header
│   ├── shared/             # KPI card, status pill, skeletons, empty state
│   └── ui/                 # shadcn/ui primitives
└── lib/
    ├── mock-data.ts        # All mock data
    └── utils.ts            # cn() utility
```
