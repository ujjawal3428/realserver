# DigiDoc Server

Backend server for collaborative document editor.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file (copy from `.env.example`):
```
PORT=3000
JWT_SECRET=your-secret-key-change-in-production
MONGODB_URI=mongodb://localhost:27017/digidoc
```

3. Make sure MongoDB is running

4. Start server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## API Endpoints

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Documents
- `GET /api/documents` - Get all user documents
- `GET /api/documents/:id` - Get single document
- `POST /api/documents` - Create new document
- `PATCH /api/documents/:id` - Update document

## WebSocket Events

### Client → Server
- `join-document` - Join a document room
- `text-change` - Send text changes
- `cursor-position` - Send cursor position

### Server → Client
- `document-content` - Receive document content
- `text-update` - Receive text updates from others
- `cursor-update` - Receive cursor updates from others
- `user-joined` - User joined notification
- `active-users` - List of active users

