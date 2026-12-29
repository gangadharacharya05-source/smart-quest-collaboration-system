import express from 'express';
import { db } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

export const feedRouter = express.Router();

// GET /api/feed?projectId=...
feedRouter.get('/', authenticateToken, (req, res) => {
  try {
    const { projectId = 'proj-1' } = req.query;
    const events = db.find('activity_events', { projectId });
    // Sort reverse chronological
    events.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
