(function () {
  // Create chatbot HTML
  var container = document.createElement("div");
  container.innerHTML =
    '<button class="chat-toggle" id="chatToggle" aria-label="Open pollution chatbot">&#x1f4ac;</button>' +
    '<div class="chat-window" id="chatWindow">' +
    '  <div class="chat-header">Pollution Assistant</div>' +
    '  <div class="chat-messages" id="chatMessages">' +
    '    <div class="chat-msg bot">Hi! I can answer questions about pollution, its effects, and solutions. Ask me anything!</div>' +
    "  </div>" +
    '  <div class="chat-input-area">' +
    '    <input type="text" id="chatInput" placeholder="Ask about pollution..." />' +
    '    <button id="chatSend">Send</button>' +
    "  </div>" +
    "</div>";
  document.body.appendChild(container);

  var toggle = document.getElementById("chatToggle");
  var win = document.getElementById("chatWindow");
  var input = document.getElementById("chatInput");
  var sendBtn = document.getElementById("chatSend");
  var messagesEl = document.getElementById("chatMessages");
  var history = [];

  toggle.addEventListener("click", function () {
    win.classList.toggle("open");
    if (win.classList.contains("open")) {
      input.focus();
    }
  });

  function addMessage(text, role) {
    var div = document.createElement("div");
    div.className = "chat-msg " + (role === "user" ? "user" : "bot");
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function sendMessage() {
    var text = input.value.trim();
    if (!text) return;
    input.value = "";
    addMessage(text, "user");
    history.push({ role: "user", content: text });

    // Show typing indicator
    var typing = document.createElement("div");
    typing.className = "chat-msg bot";
    typing.textContent = "Thinking...";
    messagesEl.appendChild(typing);
    messagesEl.scrollTop = messagesEl.scrollHeight;

    fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text, history: history.slice(0, -1) }),
    })
      .then(function (res) {
        return res.json();
      })
      .then(function (data) {
        messagesEl.removeChild(typing);
        var reply = data.reply || data.error || "Sorry, something went wrong.";
        addMessage(reply, "bot");
        history.push({ role: "assistant", content: reply });
      })
      .catch(function () {
        messagesEl.removeChild(typing);
        addMessage("Could not reach the server. Please try again.", "bot");
      });
  }

  sendBtn.addEventListener("click", sendMessage);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") sendMessage();
  });
})();
