const http = require("http");
const { WebSocketServer, WebSocket } = require("ws");

const PORT = process.env.PORT || 3000;
const rooms = new Map();

const server = http.createServer((req, res) => {
  res.end("MY WORLD V6 server is running!");
});

const wss = new WebSocketServer({ server });

wss.on("connection", (ws, req) => {
  const url = new URL(req.url, "http://localhost");
  const roomId = url.searchParams.get("room") || "town";

  if (!rooms.has(roomId)) rooms.set(roomId, new Set());
  const room = rooms.get(roomId);

  if (room.size >= 30) {
    ws.close();
    return;
  }

  room.add(ws);
  ws.send(JSON.stringify({ type: "welcome", players: room.size }));

  ws.on("message", (message) => {
    for (const player of room) {
      if (player !== ws && player.readyState === WebSocket.OPEN) {
        player.send(message.toString());
      }
    }
  });

  ws.on("close", () => {
    room.delete(ws);
    if (room.size === 0) rooms.delete(roomId);
  });
});

server.listen(PORT, "0.0.0.0");
