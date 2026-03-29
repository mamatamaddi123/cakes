import { Server } from "socket.io";
import db from "../db/config.js";
import { FRONTEND_URL } from "../config.js";

let io = null;

export const initWebSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: [FRONTEND_URL],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log("🔌 New WebSocket connection:", socket.id);

    // Admin joins their room
    socket.on("join-admin", (adminId) => {
      socket.join(`admin-${adminId}`);
      console.log(`👑 Admin ${adminId} joined WebSocket room`);
    });

    socket.on("disconnect", () => {
      console.log("🔌 Client disconnected:", socket.id);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized. Call initWebSocket first.");
  }
  return io;
};

// Helper to emit notifications
export const emitNotification = (adminId, notification) => {
  try {
    if (!io) {
      console.warn(
        "WebSocket not initialized, skipping real-time notification",
      );
      return;
    }

    io.to(`admin-${adminId}`).emit("new-notification", notification);
    console.log(`📢 Emitted notification to admin-${adminId}`);
  } catch (error) {
    console.error("❌ WebSocket emit error:", error);
  }
};
