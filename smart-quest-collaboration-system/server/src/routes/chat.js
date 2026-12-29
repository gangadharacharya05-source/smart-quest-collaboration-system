import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

export function createChatRouter(io) {
  const router = express.Router();

  // GET /api/chat?projectId=...
  router.get('/', authenticateToken, (req, res) => {
    try {
      const { projectId = 'proj-1' } = req.query;
      const messages = db.find('chat_messages', { projectId });
      messages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
      res.json(messages.slice(-100)); // Return latest 100
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /api/chat (REST fallback)
  router.post('/', authenticateToken, (req, res) => {
    try {
      const { projectId = 'proj-1', text, questId = null } = req.body;

      if (!text || !text.trim()) {
        return res.status(400).json({ error: 'Message text is required' });
      }

      const user = req.user;
      const newMessage = db.insertOne('chat_messages', {
        _id: `chat-${uuidv4().slice(0, 8)}`,
        projectId,
        userId: user._id,
        userName: user.name,
        userRole: user.role,
        userClass: user.rpgClass || user.title || 'Adventurer',
        userAvatar: user.avatar,
        text: text.trim(),
        questId,
        timestamp: new Date().toISOString(),
      });

      // Broadcast over Socket.IO
      io.to(`project:${projectId}`).emit('chat:receive_message', newMessage);

      res.status(201).json(newMessage);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
}
