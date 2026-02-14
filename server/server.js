const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/posts', require('./routes/postRoutes'));
app.use('/api/claims', require('./routes/claimRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/chat', require('./routes/chatRoutes')); // 👈 ADD CHAT ROUTES
app.use('/api/notifications', require('./routes/notificationRoutes'));
// Socket.IO for real-time chat
io.on('connection', (socket) => {
  console.log('🔌 New client connected:', socket.id);

  // Join a specific claim room for chat
  socket.on('join-claim', (claimId) => {
    socket.join(claimId);
    console.log(`User ${socket.id} joined claim room: ${claimId}`);
  });

  // Handle sending messages
  socket.on('send-message', async (data) => {
    try {
      const { claimId, message, sender } = data;

      // Broadcast the message to everyone in the claim room
      io.to(claimId).emit('new-message', {
        ...message,
        createdAt: new Date()
      });

      console.log(`💬 Message sent in claim ${claimId}`);
    } catch (error) {
      console.error('Socket message error:', error);
      socket.emit('message-error', { error: 'Failed to send message' });
    }
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('❌ Client disconnected:', socket.id);
  });
});

// Basic route to test if server works
app.get('/', (req, res) => {
  res.json({ message: '🚀 Uniclaim Server is Running!' });
});

// Connect to MongoDB with retry logic
const connectWithRetry = () => {
  console.log('⏳ Connecting to MongoDB...');
  mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/uniclaim')
    .then(() => {
      console.log('✅ Connected to MongoDB');

      // Create admin user only after successful connection
      require('./config/createAdmin')();

      // Start server
      server.listen(PORT, () => {
        console.log(`🎯 Server running on port ${PORT}`);
        console.log(`💬 Socket.IO ready for real-time chat`);
      });
    })
    .catch(err => {
      console.error('❌ MongoDB connection error:', err);
      console.log('🔄 Retrying in 5 seconds...');
      setTimeout(connectWithRetry, 5000);
    });
};

connectWithRetry();
