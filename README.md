# IoT Eagle Dashboard

A read-only dashboard for visualizing IoT device data from the [IotEagle main_api](https://github.com/IotEagle/main_api).

## Features

- 🔐 Session-based login (credentials from main_api)
- 📱 Device list with per-device data view
- 📊 Live sensor charts (auto-detects numeric fields)
- ⏱️ Time range filters: 1H / 6H / 24H / 7D
- 🔄 Auto-refresh every 30 seconds
- 📋 Raw data table with latest readings
- 🌙 Dark UI theme

## Stack

- React + Vite
- Tailwind CSS
- Recharts
- Axios

## Setup

```bash
git clone https://github.com/IotEagle/iot-dashboard.git
cd iot-dashboard
npm install

cp .env.example .env
# Edit .env → set VITE_API_URL to your main_api host

npm run dev
```

## Build

```bash
npm run build
# Output in dist/
```

## Docker

```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

## API Reference

The dashboard consumes these endpoints from main_api:

| Endpoint | Purpose |
|---|---|
| `POST /users/signin` | Authenticate and get session token |
| `POST /users/signout` | Invalidate session |
| `POST /devices/get` | List all devices for the user |
| `POST /data/get-by-device` | Get historical sensor data |
| `POST /data/stats` | Get record count and timestamp range |
