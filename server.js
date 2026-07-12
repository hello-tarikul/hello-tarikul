const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

// Socket.io সেটআপ (মোবাইল অ্যাপ থেকে কানেকশনের জন্য CORS অন করা হয়েছে)
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

io.on('connection', (socket) => {
    console.log('📱 একজন রাইডার কানেক্ট হয়েছেন। ID: ' + socket.id);

    // রাইড রুমে জয়েন করা
    socket.on('join-room', (data) => {
        const { roomId, name, phone } = data;
        socket.join(roomId);
        socket.roomId = roomId;
        socket.riderName = name;
        
        console.log(`🏍️ রাইডার [${name}] (${phone}) যোগ দিয়েছেন রুমে: ${roomId}`);
    });

    // মোবাইল থেকে লাইভ অডিও রিসিভ করে ওই রুমের বাকিদের পাঠানো
    socket.on('audio-stream', (audioBase64) => {
        if (socket.roomId) {
            // রুমে থাকা বাকিদের কাছে পাঠানো
            socket.to(socket.roomId).emit('audio-broadcast', audioBase64);
        }
    });

    socket.on('disconnect', () => {
        console.log(`❌ রাইডার ডিসকানেক্ট হয়েছেন। ID: ${socket.id}`);
    });
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`🚀 বাইক ইন্টারকম সার্ভার চলছে পোর্ট: ${PORT}-এ`);
});