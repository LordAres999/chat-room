const defaultAvatar = "https://i.pravatar.cc/150";
const usernameInput = document.getElementById("username");
const avatarInput = document.getElementById("avatar");
const previewImage = document.getElementById("avatar-preview");

usernameInput.value = localStorage.getItem("username") || "";
avatarInput.value = localStorage.getItem("avatar") || "";

function updatePreview() {
  const url = avatarInput.value.trim() || defaultAvatar;
  previewImage.src = url;
}

avatarInput.addEventListener("input", updatePreview);

async function login() {
  const username = usernameInput.value.trim();
  const avatar = avatarInput.value.trim() || defaultAvatar;

  if (!username) {
    alert("Enter a username to continue.");
    usernameInput.focus();
    return;
  }

  try {
    const response = await fetch("/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, avatar }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Unable to save user");
    }

    const data = await response.json();
    localStorage.setItem("username", data.user.username || username);
    localStorage.setItem("avatar", data.user.avatar || avatar);
    window.location.href = "chat.html";
  } catch (error) {
    console.error(error);
    alert("Could not save your user data. Try again.");
  }
}

updatePreview();
