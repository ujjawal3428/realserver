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

app.use('/api/auth', require('./routes/auth'));
app.use('/api/documents', require('./routes/documents'));

const server = http.createServer(app);

const { Server } = require('socket.io');
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log("MongoDB error:", err));

// ---------------------------
// REALTIME SOCKET LOGIC
// ---------------------------
io.on("connection", (socket) => {
  console.log("SOCKET CONNECTED:", socket.id);

  // 1. JOIN DOCUMENT ROOM
  socket.on("join-document", async ({ documentId }) => {
    console.log("JOIN REQUEST:", documentId);

    socket.join(documentId);

    const document = await Document.findById(documentId);

    if (!document) {
      socket.emit("error", "Document not found");
      return;
    }

    // Send current document content to joining user
    socket.emit("document-content", {
      content: document.content
    });

    console.log("USER JOINED ROOM:", documentId);
  });

  // 2. WHEN USER MAKES TEXT CHANGE
  socket.on("text-change", async ({ documentId, delta }) => {
    console.log("TEXT CHANGE:", documentId, delta);

    // Broadcast to everyone in SAME room except sender
    socket.broadcast.to(documentId).emit("text-update", delta);

    // Persist to DB (optional but recommended)
    await Document.findByIdAndUpdate(documentId, {
      $push: { changes: delta },
      content: "" // optional placeholder
    });
  });

  // 3. USER DISCONNECT
  socket.on("disconnect", () => {
    console.log("SOCKET DISCONNECTED:", socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
