const $ = (id) => document.getElementById(id);
let socket = null;
let reconnectTimer = null;

function setStatus(connected, label) {
  $("dot").classList.toggle("on", connected);
  $("statusText").textContent = label;
  $("connectBtn").disabled = connected;
  $("disconnectBtn").disabled = !connected;
  $("testBtn").disabled = !connected;
}

function logResult(message, good = false) {
  $("result").textContent = message;
  $("result").classList.toggle("good", good);
}

function connect() {
  const url = $("serverUrl").value.trim();
  if (!url.startsWith("wss://")) {
    logResult("Please enter a secure wss:// address ending in /ws.");
    return;
  }
  try {
    socket = new WebSocket(url);
  } catch (err) {
    logResult(`Could not start connection: ${err.message}`);
    return;
  }

  setStatus(false, "Connecting…");
  logResult("Opening secure WebSocket connection…");

  socket.addEventListener("open", () => {
    setStatus(true, "Connected");
    logResult("Connected to your Wispify Sync backend.", true);
    socket.send(JSON.stringify({ type: "hello" }));
  });

  socket.addEventListener("message", (event) => {
    let data;
    try { data = JSON.parse(event.data); } catch { return; }
    if (data.type === "connected") {
      logResult(data.message || "Backend connected.", true);
    } else if (data.type === "pong") {
      logResult("Connection test passed. The backend replied over WSS.", true);
    } else if (data.type === "hello") {
      logResult(data.message, true);
    } else if (data.type === "error") {
      logResult(data.message);
    } else if (data.type === "notice") {
      logResult(data.message);
    }
  });

  socket.addEventListener("close", () => {
    setStatus(false, "Disconnected");
    if (socket) logResult("Connection closed. You can reconnect when ready.");
  });

  socket.addEventListener("error", () => {
    setStatus(false, "Connection error");
    logResult("WebSocket connection failed. Check the URL and whether the service has finished deploying.");
  });
}

function disconnect() {
  if (socket) {
    const old = socket;
    socket = null;
    old.close(1000, "User disconnected");
  }
  setStatus(false, "Not connected");
}

$("connectBtn").addEventListener("click", connect);
$("disconnectBtn").addEventListener("click", disconnect);
$("testBtn").addEventListener("click", () => {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type: "ping", echo: "wispify-test" }));
    logResult("Testing the WSS round trip…");
  }
});

// Remember the backend address on this device.
const saved = localStorage.getItem("wispify-server-url");
if (saved) $("serverUrl").value = saved;
$("serverUrl").addEventListener("change", () => {
  localStorage.setItem("wispify-server-url", $("serverUrl").value.trim());
});
