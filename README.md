# Wispify Sync starter (0.1)

This is Stage 1: a Render-hosted Node.js WebSocket service plus a browser interface that can connect to it over `wss://`.

## Important architecture note

Deploy this as a **separate Render Web Service**. Do not replace or modify your existing Wisp proxy. The Wisp proxy is not the Wispify application backend.

## Deploy to Render

1. Download and unzip this project.
2. Create a new GitHub repository and upload the contents of this folder.
3. In Render, choose **New + → Blueprint** and connect that repository.
4. Render will read `render.yaml` and create the `wispify-sync` web service.
5. Wait for deployment to finish.
6. Open `https://YOUR-SERVICE.onrender.com/health`. It should return JSON with `"ok": true`.
7. The WebSocket endpoint is `wss://YOUR-SERVICE.onrender.com/ws`.

You can also create a Render Web Service manually:
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/health`

## Test from the laptop

1. Open `public/index.html` locally in the laptop browser, or visit the service's root URL.
2. Enter `wss://YOUR-SERVICE.onrender.com/ws`.
3. Click **Connect**, then **Test connection**.
4. A successful test displays: "Connection test passed. The backend replied over WSS."

## What is and isn't implemented yet

Implemented:
- Render-compatible HTTP service
- WebSocket endpoint at `/ws`
- Secure WSS support through Render TLS
- Basic keepalive ping frames
- Local browser UI and connection test

Not implemented yet:
- Spotify OAuth / playlist reading
- SoundCloud search integration
- Match review and persistence
- Shareable playlist pages
- SoundCloud player queue

Those require provider credentials and the next development stage. The app does not download or extract audio.

## Spotify access note

Spotify's current Web API documentation says API access requires authorization and lists Premium as a prerequisite for getting started with the Web API. Private playlists also require the `playlist-read-private` scope. We'll verify the account/app eligibility before building the Spotify connector.

## SoundCloud note

SoundCloud's official API supports track search and its Widget player / oEmbed playback. Some tracks are blocked, preview-only, or unavailable for off-platform streaming. The app should only offer playable results and should use SoundCloud's supported player.
