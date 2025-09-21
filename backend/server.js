const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http'); // for socket.io
const { Server } = require('socket.io');
const authRoutes = require('./routes/auth');

const app = express();
const server = http.createServer(app);

// --- SOCKET.IO ---
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // frontend URL
    methods: ["GET", "POST"]
  }
});

let onlineUsers = {}; // track online users: { userId: socketId }

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // User joins with their userId
  socket.on('join', (userId) => {
    onlineUsers[userId] = socket.id;

    // Emit updated online users to all clients
    io.emit('onlineUsers', onlineUsers);
  });

  // Listen for chat messages
  socket.on('sendMessage', ({ conversationId, message, senderId, receiverId }) => {
    // Broadcast to receiver if online
    if (receiverId && onlineUsers[receiverId]) {
      io.to(onlineUsers[receiverId]).emit('receiveMessage', { conversationId, message });
    }

    // Optional: send back to sender to confirm message sent
    socket.emit('messageSent', { conversationId, message });
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    for (let userId in onlineUsers) {
      if (onlineUsers[userId] === socket.id) {
        delete onlineUsers[userId];
        break;
      }
    }
    // Emit updated online users after disconnect
    io.emit('onlineUsers', onlineUsers);
  });
});

// --- MIDDLEWARE ---
app.use(cors());
app.use(express.json());
app.use('/auth', authRoutes);

// --- DATABASE ---
mongoose.connect('mongodb://localhost:27017/chatApp', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('DB connected'))
  .catch(err => console.log(err));

// --- START SERVER ---
server.listen(5000, () => console.log('Server running on port 5000'));
