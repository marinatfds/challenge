# OilSight

Digital platform that provides real-time monitoring and analytics for offshore oil platforms. 
OilSight receives data from automation systems (PCS7) and delivers:
• Real-time sensor values (e.g., pressure, temperature, vibration, energy)
• Alerts (Low/Medium/High severity)
• Historical trends
Built with React, TypeScript, and Vite.

## How to Run

**Prerequisites:** Node.js >= 18.0.0

```bash
# Install dependencies
npm install

# Start development server (with mock API)
npm run dev

# Build for production
npm run build

# Run tests
npm run test

# Run tests in watch mode
npm run test:watch

# Lint
npm run lint
```

The dev server runs at `http://localhost:5173` by default. The mock API is served at `/api/*` via a Vite middleware plugin.

---

## Architecture Overview

### Project Structure

```
src/
├── api/                  # API layer & mock backend
│   ├── client.ts         # Fetch client + mockApi (in-memory)
│   ├── mockData.ts       # Seed data generators
│   ├── mockServer.ts     # Vite plugin intercepting /api/*
│   └── realtimeStream.ts # Simulated real-time updates
├── components/           # Reusable UI components
├── hooks/                # Data-fetching & state hooks
├── pages/                # Route-level pages
├── types/                # TypeScript interfaces
├── utils/                # Helpers (formatting, etc.)
└── test/                 # Test setup (jest-dom)
```

### Data Flow

1. **API layer** (`api/client.ts`): Single `fetch`-based client calling `/api/*`. Requests are handled by the Vite mock middleware.

2. **Mock server** (`api/mockServer.ts`): Vite plugin that intercepts `/api/*` and responds with data from `mockApi`. No separate server process.

3. **Realtime stream** (`api/realtimeStream.ts`): Poll-based simulator (every 2s) emitting equipment updates and alerts. `useEquipment` subscribes to apply updates to the equipment list.

4. **Hooks**: `useEquipment`, `useEquipmentDetail`, `useAlerts` encapsulate loading, error and data. They call `api` and (for equipment) subscribe to `realtimeStream`.

5. **Pages**: Dashboard (gauges, health chart, recent alerts, kpis), Equipment Overview (table, filters, sort), Equipment Detail (kpis, trends, alerts), Alerts (kpis, table, filters, sort)


## Decisions & Trade-offs

### Mock API

**Decision:** Use a Vite plugin to intercept `/api/*`.

**Trade-offs:**
- Dev and tests share the same fetch surface
- Simple to swap for a real backend (same `/api` paths)
- Mock logic lives in the app bundle, not suitable for a real API

### Poll-Based Realtime Simulation

**Decision:** `realtimeStream` uses `setInterval` to emit updates every 2 seconds

**Trade-offs:**
- Simple
- Works with the mock API
- Not true real-time, would switch to WebSocket/SSE

### React Hooks for Data Fetching

**Decision:** Custom hooks (`useEquipment`, `useEquipmentDetail`, `useAlerts`)

**Trade-offs:**
- Full control over loading/error
- Straightforward to test with mocked `api`
- No built-in caching or retries 

### MUI for Charts

**Decision:** Use `@mui/x-charts` (Gauge, BarChart, LineChart)

**Trade-offs:**
- Good designs
- May consider other chart libs such as Chartjs

### Vitest + React Testing Library

**Decision:** Vitest instead of Jest; RTL for component tests.

**Trade-offs:**
- Vite integration
- Same config as build, no Jest/Vite mismatch
