const socket = io();
const defaultAvatar = "https://i.pravatar.cc/150";

const username = localStorage.getItem("username");
const avatar = localStorage.getItem("avatar") || defaultAvatar;

const form = document.getElementById("form");
const input = document.getElementById("input");
const messages = document.getElementById("messages");
const userInfo = document.getElementById("user-info");

if (!username) {
  window.location.href = "login.html";
}

userInfo.innerHTML = `
  <img src="${avatar}" alt="Your avatar" />
  <span>${username}</span>
`;

function renderMessage(msg) {
  const messageUser = msg.user || "Unknown";
  const messageAvatar = msg.avatar || defaultAvatar;
  const wrapper = document.createElement("div");
  wrapper.classList.add("message");

  if (messageUser === username) {
    wrapper.classList.add("me");
  }

  wrapper.innerHTML = `
    <img src="${messageAvatar}" alt="${messageUser}" />
    <div class="message-content">
      <div class="message-header">
        <span class="sender">${messageUser}</span>
      </div>
      <div class="bubble">${msg.text}</div>
    </div>
  `;

  messages.appendChild(wrapper);
  messages.scrollTop = messages.scrollHeight;
}

async function loadMessages() {
  try {
    const res = await fetch("/messages");
    const data = await res.json();
    messages.innerHTML = "";
    data.forEach(renderMessage);
  } catch (err) {
    console.error("Error loading messages:", err);
  }
}

loadMessages();

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!input.value.trim()) return;

  const messageData = {
    user: username,
    text: input.value.trim(),
    avatar,
  };

  socket.emit("message", messageData);
  input.value = "";
});

socket.on("message", (msg) => {
  renderMessage(msg);
});
