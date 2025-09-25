const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

app.get('/', (req, res) => {
  res.send('Socket.IO Running on Server');
});

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  socket.on('chat_message', (msg) => {
    console.log('Message received:', msg);
    io.emit('chat_message', msg); // broadcast to all clients
  });

  socket.on('disconnect', () => {
    console.log('A user disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
