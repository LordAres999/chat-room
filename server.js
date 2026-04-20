const fs = require("fs");
const path = require("path");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { createClient } = require("@supabase/supabase-js");
const dotenv = require("dotenv");

const rootEnv = path.join(__dirname, ".env");
const publicEnv = path.join(__dirname, "public", ".env");
const envPath = fs.existsSync(rootEnv) ? rootEnv : publicEnv;

dotenv.config({ path: envPath });

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

app.post("/users", async (req, res) => {
  const { username, avatar } = req.body;
  if (!username) {
    return res.status(400).json({ error: "Username is required" });
  }

  const user = {
    username,
    avatar: avatar || "https://i.pravatar.cc/150",
    last_seen: new Date().toISOString(),
  };

  try {
    const { data, error } = await supabase
      .from("users")
      .upsert(user, { onConflict: "username" })
      .select()
      .single();

    if (error) {
      console.error("Supabase error saving user:", error);
      return res.status(500).json({ error: "Unable to save user" });
    }

    res.json({ user: data });
  } catch (error) {
    console.error("Server error saving user:", error);
    res.status(500).json({ error: "Unable to save user" });
  }
});

app.get("/messages", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Supabase error fetching messages:", error);
      return res.status(500).json({ error: error.message });
    }

    res.json(data || []);
  } catch (error) {
    console.error("Server error fetching messages:", error);
    res.status(500).json({ error: "Unable to load messages" });
  }
});

io.on("connection", (socket) => {
  socket.on("message", async (msg) => {
    try {
      await supabase.from("messages").insert([msg]);
    } catch (error) {
      console.error("Supabase error inserting message:", error);
    }
    io.emit("message", msg);
  });
});

const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
