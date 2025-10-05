const { Server } = require("socket.io");

const connectedUsers = {};
let io;

exports.initSocketServer = (server) => {
  io = new Server(server, {
    cors: {
      credentials: true,
      origin: process.env.CLIENT_URL,
    },
  });

  io.on("connection", (socket) => {
    const userId = socket.handshake.query.id;
    console.log(userId);
    connectedUsers[userId] = socket.id;

    console.log("user connected", userId, socket.id);

    io.emit("onlineUsers", Object.keys(connectedUsers));

    socket.on("disconnect", (socket) => {
      delete connectedUsers[userId];
      console.log("user disconnected", userId, socket.id);

      io.emit("onlineUsers", Object.keys(connectedUsers));
    });
  });
};

exports.io = io;
exports.getReceiverSocketId = (receiverId) => connectedUsers[receiverId];
