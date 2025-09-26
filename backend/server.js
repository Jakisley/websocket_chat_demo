const WebSocket = require("ws");

const PORT = 8080;
const wss = new WebSocket.Server({ port: PORT });

wss.on("connection", (ws) => {
  console.log("🔗 Новый клиент подключился");

  ws.on("message", (message) => {
    try {
      const data = JSON.parse(message);
      if (data.type === "join") {
        ws.username = data.username;
        console.log(`👤 ${ws.username} вошёл`);
        broadcast({ type: "system", message: `👤 ${ws.username} вошёл` });
      } else if (data.type === "chat") {
        broadcast({ sender: ws.username, message: data.message });
      }
    } catch {
      console.log("⚠️ Невалидное сообщение:", message.toString());
    }
  });

  ws.on("close", () => {
    if (ws.username) {
      console.log(`🚪 ${ws.username} вышел`);
      broadcast({ type: "system", message: `🚪 ${ws.username} вышел` });
    }
  });
});

function broadcast(msg) {
  const data = JSON.stringify(msg);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
}

console.log(`🚀 Сервер запущен на ws://localhost:${PORT}`);
