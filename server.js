const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

// হোম রাউট (সার্ভার চেক করার জন্য)
app.get('/', (req, res) => {
  res.send('Bike Rider Backend is Live & Working!');
});

const users = {
  "tarikul": "123456"
};

// 1️⃣ লগইন এপিআই
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ success: false, message: "সব তথ্য দিন" });
  }

  if (!users[username]) {
    users[username] = password;
    return res.json({ success: true, message: "নতুন অ্যাকাউন্ট তৈরি হয়েছে এবং লগইন সফল!" });
  }

  if (users[username] === password) {
    return res.json({ success: true, message: "লগইন সফল!" });
  } else {
    return res.status(401).json({ success: false, message: "পাসওয়ার্ড ভুল হয়েছে!" });
  }
});

// 2️⃣ পাসওয়ার্ড রিসেট এপিআই
app.post('/api/forgot-password', (req, res) => {
  const { username, newPassword } = req.body;
  if (users[username]) {
    users[username] = newPassword;
    return res.json({ success: true, message: "পাসওয়ার্ড রিসেট সফল!" });
  }
  res.status(404).json({ success: false, message: "ইউজার পাওয়া যায়নি!" });
});

// 3️⃣ সকেট লজিক
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

io.on('connection', (socket) => {
  console.log(`Rider connected: ${socket.id}`);

  socket.on('join-room', ({ roomId, name }) => {
    socket.join(roomId);
    io.to(roomId).emit('room-ready', { message: `${name} যুক্ত হয়েছেন!` });
  });

  socket.on('disconnect', () => {
    console.log(`Disconnected: ${socket.id}`);
  });
});

// রেন্ডারের জন্য ডাইনামিক পোর্ট
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port: ${PORT}`);
});