const express = require('express');
const http = require('http');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Document = require('./models/Document');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/documents', require('./routes/documents'));

// HTTP server
const server = http.createServer(app);

// Socket.IO server
const { Server } = require('socket.io');
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// ---------------------------
// MongoDB Connection
// ---------------------------
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error("MongoDB URI not set! Check environment variables.");
  process.exit(1);
}

mongoose.connect(mongoUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ MongoDB connected"))
.catch((err) => {
  console.error("❌ MongoDB connection error:", err);
  process.exit(1);
});

// ---------------------------
// REALTIME SOCKET LOGIC
// ---------------------------
io.on("connection", (socket) => {
  console.log("🟢 SOCKET CONNECTED:", socket.id);

  // JOIN DOCUMENT ROOM
  socket.on("join-document", async ({ documentId }) => {
    console.log("JOIN REQUEST:", documentId);
    socket.join(documentId);

    const document = await Document.findById(documentId);
    if (!document) {
      socket.emit("error", "Document not found");
      return;
    }

    socket.emit("document-content", { content: document.content });
    console.log("USER JOINED ROOM:", documentId);
  });

  // TEXT CHANGE
  socket.on("text-change", async ({ documentId, delta }) => {
    console.log("TEXT CHANGE:", documentId, delta);
    socket.broadcast.to(documentId).emit("text-update", delta);

    // Persist changes (optional)
    await Document.findByIdAndUpdate(documentId, {
      $push: { changes: delta },
      content: "" // optional placeholder
    });
  });

  // USER DISCONNECT
  socket.on("disconnect", () => {
    console.log("🔴 SOCKET DISCONNECTED:", socket.id);
  });
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
