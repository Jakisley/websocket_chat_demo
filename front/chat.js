const username = "User" + Math.floor(Math.random() * 1000);
const chat = document.getElementById("chat");
const input = document.getElementById("msg");
const btn = document.getElementById("send");
const socket = new WebSocket("ws://localhost:8080");
socket.onopen = () => {
    console.log(`🔗 Подключено как ${username}`, "system");
    socket.send(JSON.stringify({ type: "join", username }));
};
socket.onclose = () => log("❌ Соединение закрыто", "system");
socket.onerror = () => log("⚠️ Ошибка соединения", "system");
socket.onmessage = (event) => {
    var _a;
    try {
        const data = JSON.parse(event.data);
        if (data.type === "system") {
            log((_a = data.message) !== null && _a !== void 0 ? _a : "", "system");
        }
        else if (data.sender && data.message) {
            log(`${data.sender}: ${data.message}`, data.sender === username ? "me" : "other");
        }
    }
    catch (_b) {
        log("📩 " + event.data, "other");
    }
};
btn.onclick = send;
input.addEventListener("keydown", (e) => {
    if (e.key === "Enter")
        send();
});
function send() {
    const text = input.value.trim();
    if (!text)
        return;
    const msg = { type: "chat", sender: username, message: text };
    socket.send(JSON.stringify(msg));
    input.value = "";
}
function log(msg, cls) {
    const p = document.createElement("p");
    p.className = cls;
    p.textContent = msg;
    chat.appendChild(p);
    chat.scrollTop = chat.scrollHeight;
}
