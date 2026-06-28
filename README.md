# Auction Frontend

React + Vite frontend for the FC 26 Live Multiplayer Auction app.

## Structure

```
src/
├── components/       # Feature components (each in its own folder)
├── context/          # React context providers
├── services/         # Socket client
├── styles/
│   ├── global.css
│   └── components/   # One CSS file per component
└── utils/            # Excel parsing and export helpers
```

## Setup

```bash
cp .env.example .env
npm install
npm run dev
```

App runs at `http://localhost:5173`.

Ensure the backend is running at `http://localhost:3000` (or update `VITE_SOCKET_URL`).

## Build

```bash
npm run build
npm run preview
```
