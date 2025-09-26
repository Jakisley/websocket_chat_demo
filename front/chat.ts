const username: string = "User" + Math.floor(Math.random() * 1000);
const chat = document.getElementById("chat") as HTMLDivElement;
const input = document.getElementById("msg") as HTMLInputElement;
const btn = document.getElementById("send") as HTMLButtonElement;

interface ChatMessage {
  type: "chat" | "system" | "join";
  sender?: string;
  message?: string;
}

const socket = new WebSocket("ws://localhost:8080");

socket.onopen = () => {
  log(`🔗 Подключено как ${username}`, "system");
  socket.send(JSON.stringify({ type: "join", username }));
};

socket.onclose = () => log("❌ Соединение закрыто", "system");
socket.onerror = () => log("⚠️ Ошибка соединения", "system");

socket.onmessage = (event: MessageEvent) => {
  try {
    const data: ChatMessage = JSON.parse(event.data);

    if (data.type === "system") {
      log(data.message ?? "", "system");
    } else if (data.sender && data.message) {
      log(
        `${data.sender}: ${data.message}`,
        data.sender === username ? "me" : "other"
      );
    }
  } catch {
    log("📩 " + event.data, "other");
  }
};

btn.onclick = send;
input.addEventListener("keydown", (e: KeyboardEvent) => {
  if (e.key === "Enter") send();
});

function send(): void {
  const text = input.value.trim();
  if (!text) return;

  const msg: ChatMessage = { type: "chat", sender: username, message: text };
  socket.send(JSON.stringify(msg));
  input.value = "";
}

function log(msg: string, cls: string): void {
  const p = document.createElement("p");
  p.className = cls;
  p.textContent = msg;
  chat.appendChild(p);
  chat.scrollTop = chat.scrollHeight;
}
