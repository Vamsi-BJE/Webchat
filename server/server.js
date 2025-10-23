import dotenv from "dotenv";
dotenv.config();
// backend/server.js
import express from "express";
import mongoose from "mongoose";
import http from "http";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./config/Database.js";

import { authRoutes } from "./routes/auth.js";
import { contactsRoutes } from "./routes/Contacts.js";
import { authMiddleware } from "./middleware/auth.js";

import Message from "./models/Messages.js";
import User from "./models/User.js";

import { Server } from "socket.io";

const app = express();

// --- Middleware ---
app.use(cors());
app.use(express.json());

// --- Routes ---
app.use("/api/auth", authRoutes);
app.use("/api/contacts", contactsRoutes);

// Test root route
app.get("/", (req, res) => {
  res.json({ message: "Server is running 🚀" });
});

// Test protected route
app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({ message: `Hello ${req.user.username}, you accessed a protected route!` });
});

// --- MongoDB connection ---
connectDB();
mongoose.connection.on("connected", () => console.log("✅ MongoDB connected"));
mongoose.connection.on("error", (err) => console.error("❌ MongoDB connection error:", err));

// --- HTTP & Socket.IO ---
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

// Track userId -> socket.id
const userSockets = {};

// --- Get all socket instances for a given user room ---
const getSocketsInRoom = async (room) => {
    const sockets = await io.in(room).fetchSockets();
    return sockets;
}

// --- Notify contacts when a user goes online/offline ---
const notifyContacts = async (userId, status, lastSeen = null) => {
  try {
    const user = await User.findById(userId).select("contacts");
    if (!user || !user.contacts) return;

    user.contacts.forEach((contactId) => {
        // Emit to the contact's room
      io.to(contactId.toString()).emit("contactStatus", { userId, online: status, lastSeen });
    });
  } catch (err) {
    console.error("Notify Contacts Error:", err);
  }
};

// Notify contacts when a user goes online/offline
// const notifyContacts = async (userId, status) => {
//   try {
//     const user = await User.findById(userId).select("contacts");
//     if (!user || !user.contacts) return;

//     user.contacts.forEach((contactId) => {
//       const socketId = userSockets[contactId.toString()];
//       if (socketId) io.to(socketId).emit("contactStatus", { userId, online: status, lastSeen: new Date() });
//     });
//   } catch (err) {
//     console.error("Notify Contacts Error:", err);
//   }
// };

// --- Socket.IO Events ---
io.on("connection", (socket) => {
  console.log("🔗 New client connected:", socket.id);

  // User joins their room
  socket.on("join", async (userId) => {
    if (!userId) return;

    socket.join(userId);
    userSockets[userId] = socket.id;

    try {
      await User.findByIdAndUpdate(userId, { online: true });
      notifyContacts(userId, true);
      console.log(`User ${userId} joined room`);
    } catch (err) {
      console.error("Join Error:", err);
    }
  });

    // Stash userId on the socket object for later use
  // const userId = socket.handshake.query.userId;
  // if(userId) {
  //   socket.join(userId);
  //   console.log(`User ${userId} joined room`);
  //   User.findByIdAndUpdate(userId, { online: true }).then(() => {
  //       notifyContacts(userId, true);
  //   });
  // }

  // Send message
  socket.on("sendMessage", async ({ sender, receiver, text }) => {
    if (!sender || !receiver || !text) return;

    try {
      const message = new Message({
        sender: new mongoose.Types.ObjectId(sender),
        receiver: new mongoose.Types.ObjectId(receiver),
        text,
      });

      await message.save();

      const messageObj = {
        ...message._doc,
        sender: message.sender.toString(),
        receiver: message.receiver.toString(),
      };
          io.to(receiver.toString()).emit("receiveMessage", messageObj);
          io.to(sender.toString()).emit("receiveMessage", messageObj);

    } catch (err) {
      console.error("SendMessage Error:", err);
    }
  });

  // Load messages between two users
  socket.on("getMessages", async ({ userId, friendId }) => {
    if (!userId || !friendId) return;

    try {
      const messages = await Message.find({
        $or: [
          { sender: new mongoose.Types.ObjectId(userId), receiver: new mongoose.Types.ObjectId(friendId) },
          { sender: new mongoose.Types.ObjectId(friendId), receiver: new mongoose.Types.ObjectId(userId) },
        ],
      }).sort({ timestamp: 1 });

      const messagesObj = messages.map(m => ({
        ...m._doc,
        sender: m.sender.toString(),
        receiver: m.receiver.toString(),
      }));

      socket.emit("loadMessages", messagesObj);
    } catch (err) {
      console.error("GetMessages Error:", err);
    }
  });

  // Typing indicators
  socket.on("typing", ({ senderId, receiverId }) => {
    io.to(receiverId).emit("typing", { senderId });
  });

  socket.on("stopTyping", ({ senderId, receiverId }) => {
    io.to(receiverId).emit("stopTyping", { senderId });
  });

  // Disconnect
  socket.on("disconnect", async () => {
    let disconnectedUserId;
    for (const userId in userSockets) {
      if (userSockets[userId] === socket.id) {
        disconnectedUserId = userId;
        delete userSockets[userId];
        break;
      }
    }

    if (disconnectedUserId) {
      try {
        await User.findByIdAndUpdate(disconnectedUserId, {
          online: false,
          lastSeen: new Date(),
        });
        notifyContacts(disconnectedUserId, false);
        console.log(`User ${disconnectedUserId} disconnected`);
      } catch (err) {
        console.error("Disconnect Error:", err);
      }
    }

    console.log("❌ Client disconnected:", socket.id);
  });
});


// Serve React frontend
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, "../client/build")));
app.get("/*path", (req, res) => {
  res.sendFile(path.join(__dirname, "../client/build", "index.html"));
});

// Start server
server.listen(5000, () => console.log("🚀 Server running on port 5000"));

