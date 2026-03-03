const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config({ path: '.env.local' });

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: ["http://localhost:3000", "http://127.0.0.1:3000"],
        methods: ["GET", "POST"]
    }
});

io.on('connection', (socket) => {
    console.log('✓ User connected:', socket.id);

    socket.on('join_room', (roomId) => {
        socket.join(roomId);
        console.log(`✓ User ${socket.id} joined room: ${roomId}`);
        
        // Notify others in the room that a user joined
        socket.to(roomId).emit('user_joined_room', {
            timestamp: new Date().toISOString()
        });
    });

    socket.on('leave_room', (roomId) => {
        socket.leave(roomId);
        console.log(`✓ User ${socket.id} left room: ${roomId}`);
        
        // Notify others in the room that a user left
        socket.to(roomId).emit('user_left_room_broadcast', {
            timestamp: new Date().toISOString()
        });
    });

    socket.on('user_left_room', (data) => {
        console.log(`✓ User left room - Room: ${data.roomId}, User: ${data.username}`);
        
        // Broadcast to all connected users (not just in room)
        // This updates the room list and member count for everyone
        io.emit('member_left', {
            roomId: data.roomId,
            userId: data.userId,
            username: data.username,
            timestamp: data.timestamp
        });
        
        // Also broadcast to the specific room
        socket.to(data.roomId).emit('user_left_room_update', {
            userId: data.userId,
            username: data.username,
            timestamp: data.timestamp
        });
    });

    socket.on('send_message', (message) => {
        console.log(`Message received in room ${message.room_id}:`, message.content?.substring(0, 50));
        // Broadcast to everyone in the room EXCEPT sender (sender already has it optimistically or from DB return)
        // Actually, usually easier to broadcast to all including sender if sender waits for ack, 
        // BUT since we are saving to DB first in the client, the sender already has the data.
        // So broadcast to others.
        socket.to(message.room_id).emit('receive_message', message);
    });

    // Also handle delete events if needed
    socket.on('delete_message', (payload) => {
        console.log('Message delete event:', payload);
        socket.to(payload.roomId).emit('message_deleted', payload.messageId);
    });

    socket.on('disconnect', () => {
        console.log('✓ User disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
    console.log(`WebSocket server running on port ${PORT}`);
});
