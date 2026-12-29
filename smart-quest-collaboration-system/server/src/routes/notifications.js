import express from 'express';
import { db } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

function getCategoryForType(type) {
  switch (type) {
    case 'QUEST_ASSIGNED':
      return 'ASSIGNMENT';
    case 'QUEST_SUBMITTED':
    case 'QUEST_APPROVED':
    case 'QUEST_REJECTED':
      return 'REVIEW';
    case 'XP_AWARDED':
    case 'LEVEL_UP':
      return 'REWARD';
    case 'ACHIEVEMENT_UNLOCKED':
      return 'ACHIEVEMENT';
    case 'QUEST_CREATED':
    case 'QUEST_UPDATED':
    default:
      return 'QUEST';
  }
}

export function createNotificationRouter(io) {
  const router = express.Router();

  // GET /api/notifications
  router.get('/', authenticateToken, (req, res) => {
    try {
      const userId = req.user._id;
      const userRole = req.user.role;

      const allNotifs = db.find('notifications', {});
      // Filter notifications belonging to this user, their role, or broadcast to 'all'
      const userNotifs = allNotifs
        .filter(
          (n) => n.userId === userId || n.recipientRole === userRole || n.userId === 'all'
        )
        .map((n) => ({
          ...n,
          category: n.category || getCategoryForType(n.type),
        }));

      // Sort newest first
      userNotifs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      res.json(userNotifs);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // PUT /api/notifications/:id/read
  router.put('/:id/read', authenticateToken, (req, res) => {
    try {
      const notifId = req.params.id;
      const notif = db.findOne('notifications', { _id: notifId });
      if (!notif) {
        return res.status(404).json({ error: 'Notification not found' });
      }

      const updated = db.updateOne('notifications', notifId, { read: true });
      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // PUT /api/notifications/mark-all-read
  router.put('/mark-all-read', authenticateToken, (req, res) => {
    try {
      const userId = req.user._id;
      const userRole = req.user.role;

      const allNotifs = db.find('notifications', {});
      allNotifs.forEach((n) => {
        if (n.userId === userId || n.recipientRole === userRole || n.userId === 'all') {
          db.updateOne('notifications', n._id, { read: true });
        }
      });

      res.json({ success: true, message: 'All notifications marked as read' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // DELETE /api/notifications/clear-read
  router.delete('/clear-read', authenticateToken, (req, res) => {
    try {
      const userId = req.user._id;
      const userRole = req.user.role;

      const allNotifs = db.find('notifications', {});
      let count = 0;
      allNotifs.forEach((n) => {
        if (
          n.read &&
          (n.userId === userId || n.recipientRole === userRole || n.userId === 'all')
        ) {
          db.deleteOne('notifications', n._id);
          count++;
        }
      });

      res.json({ success: true, clearedCount: count });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // DELETE /api/notifications/:id
  router.delete('/:id', authenticateToken, (req, res) => {
    try {
      const notifId = req.params.id;
      const notif = db.findOne('notifications', { _id: notifId });
      if (!notif) {
        return res.status(404).json({ error: 'Notification not found' });
      }

      db.deleteOne('notifications', notifId);
      res.json({ success: true, id: notifId });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
}
