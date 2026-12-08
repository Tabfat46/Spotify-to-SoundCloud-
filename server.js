const express = require("express");
const http = require("http");
const path = require("path");
const crypto = require("crypto");
const { WebSocketServer, WebSocket } = require("ws");

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });
const PORT = process.env.PORT || 10000;

app.use(express.json({ limit: "256kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "wispify-sync", version: "0.1.0" });
});

function send(ws, type, payload = {}) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type, ...payload, at: new Date().toISOString() }));
  }
}

wss.on("connection", (ws) => {
  const clientId = crypto.randomUUID();
  send(ws, "connected", {
    clientId,
    message: "Wispify Sync backend connection established."
  });

  ws.on("message", (raw) => {
    let message;
    try {
      message = JSON.parse(raw.toString());
    } catch {
      send(ws, "error", { message: "Message must be valid JSON." });
      return;
    }

    if (message.type === "ping") {
      send(ws, "pong", { echo: message.echo ?? null });
      return;
    }

    if (message.type === "hello") {
      send(ws, "hello", { message: "Hello from Wispify Sync on Render." });
      return;
    }

    // Spotify and SoundCloud integration will be added in the next stage.
    send(ws, "notice", {
      message: `Received "${String(message.type || "unknown")}". Playlist integrations are not enabled yet.`
    });
  });

  ws.on("error", (err) => {
    console.error("WebSocket client error:", err.message);
  });
});

// Keep connections healthy through idle periods.
const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.readyState === WebSocket.OPEN) ws.ping();
  }
}, 25000);

wss.on("close", () => clearInterval(heartbeat));

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Wispify Sync listening on ${PORT}`);
});
