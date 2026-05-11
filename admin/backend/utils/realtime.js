const { Server } = require("socket.io");

let io;

const initializeRealtime = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    },
  });

  return io;
};

const emitPatientRegistered = (patient) => {
  if (!io) return;

  io.emit("patient:registered", patient);
};

module.exports = {
  initializeRealtime,
  emitPatientRegistered,
};