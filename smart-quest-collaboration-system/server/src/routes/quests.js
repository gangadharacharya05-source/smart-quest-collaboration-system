import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { awardQuestXP, getTierInfo, DIFFICULTY_XP } from '../gamification.js';
import { realtimeCache } from '../cache.js';

export function createQuestRouter(io) {
  const router = express.Router();

  // GET /api/quests
  router.get('/', authenticateToken, (req, res) => {
    try {
      const { projectId } = req.query;
      const query = projectId ? { projectId } : {};
      const quests = db.find('quests', query);
      res.json(quests);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET /api/quests/:id
  router.get('/:id', authenticateToken, (req, res) => {
    try {
      const quest = db.findOne('quests', { _id: req.params.id });
      if (!quest) {
        return res.status(404).json({ error: 'Quest not found' });
      }
      res.json(quest);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /api/quests - Create quest (Guild Master only)
  router.post('/', authenticateToken, requireRole(['Guild Master']), (req, res) => {
    try {
      const { title, description, difficulty = 'Medium', xpReward, tags = [], projectId = 'proj-1', dueDate } = req.body;

      if (!title || !description) {
        return res.status(400).json({ error: 'Title and description are required' });
      }

      const reward = xpReward ? parseInt(xpReward, 10) : DIFFICULTY_XP[difficulty] || 120;

      const newQuest = db.insertOne('quests', {
        _id: `quest-${uuidv4().slice(0, 8)}`,
        projectId,
        title,
        description,
        difficulty,
        xpReward: reward,
        status: 'Available',
        tags: Array.isArray(tags) ? tags : [tags],
        createdBy: req.user._id,
        createdByName: req.user.name,
        assigneeId: null,
        assigneeName: null,
        version: 1,
        submissionNotes: '',
        reviewFeedback: '',
        dueDate: dueDate || new Date(Date.now() + 86400000 * 3).toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      // Activity Feed Event
      const feedItem = db.insertOne('activity_events', {
        _id: `act-${uuidv4().slice(0, 8)}`,
        projectId,
        type: 'QUEST_CREATED',
        message: `📜 ${req.user.name} (Guild Master) posted new quest: "${newQuest.title}" [${newQuest.difficulty} - ${newQuest.xpReward} XP]`,
        userId: req.user._id,
        userName: req.user.name,
        questId: newQuest._id,
        questTitle: newQuest.title,
        timestamp: new Date().toISOString(),
      });

      realtimeCache.invalidateQuestCache(projectId);
      realtimeCache.recordBroadcast();

      // Real-time broadcast
      io.to(`project:${projectId}`).emit('quest:created', newQuest);
      io.to(`project:${projectId}`).emit('feed:event', feedItem);

      // Notification
      const notifNew = db.insertOne('notifications', {
        _id: `notif-${uuidv4().slice(0, 8)}`,
        userId: 'all',
        type: 'QUEST_CREATED',
        category: 'QUEST',
        title: 'New Quest Forged',
        message: `${req.user.name} forged new quest "${newQuest.title}" [${newQuest.difficulty} - ${newQuest.xpReward} XP]`,
        questId: newQuest._id,
        questTitle: newQuest.title,
        read: false,
        createdAt: new Date().toISOString(),
      });
      io.to(`project:${projectId}`).emit('notification:new', notifNew);

      res.status(201).json(newQuest);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // PUT /api/quests/:id/claim - Atomic Quest Claim (OCC race condition defense)
  router.put('/:id/claim', authenticateToken, requireRole(['Adventurer']), (req, res) => {
    try {
      const questId = req.params.id;
      const current = db.findOne('quests', { _id: questId });

      if (!current) {
        return res.status(404).json({ error: 'Quest not found' });
      }

      // Check if already claimed or not Available
      if (current.status !== 'Available') {
        realtimeCache.recordCollisionPrevented();
        io.to(`project:${current.projectId}`).emit('concurrency:collision_prevented', {
          questId,
          type: 'CLAIM_COLLISION',
          message: `⚔️ Race Condition Intercepted! Quest "${current.title}" was already claimed by ${current.assigneeName || 'another Adventurer'}.`,
          winner: current.assigneeName,
          loser: req.user.name,
          timestamp: new Date().toISOString(),
        });

        return res.status(409).json({
          error: `Claim collision: This quest was just claimed by ${current.assigneeName || 'another Adventurer'}. The board has been synchronized.`,
          currentQuest: current,
        });
      }

      // Atomic Update simulating findOneAndUpdate with status guard
      const updatedQuest = db.findOneAndUpdate(
        'quests',
        { _id: questId, status: 'Available' },
        {
          $set: {
            status: 'In Progress',
            assigneeId: req.user._id,
            assigneeName: req.user.name,
          },
        }
      );

      if (!updatedQuest) {
        realtimeCache.recordCollisionPrevented();
        return res.status(409).json({
          error: 'Atomic conflict: Quest status changed simultaneously by another client.',
        });
      }

      // Activity Feed Event
      const feedItem = db.insertOne('activity_events', {
        _id: `act-${uuidv4().slice(0, 8)}`,
        projectId: updatedQuest.projectId,
        type: 'QUEST_CLAIMED',
        message: `⚔️ ${req.user.name} accepted Quest: "${updatedQuest.title}"`,
        userId: req.user._id,
        userName: req.user.name,
        questId: updatedQuest._id,
        questTitle: updatedQuest.title,
        timestamp: new Date().toISOString(),
      });

      realtimeCache.invalidateQuestCache(updatedQuest.projectId);
      realtimeCache.recordBroadcast();

      io.to(`project:${updatedQuest.projectId}`).emit('quest:claimed', updatedQuest);
      io.to(`project:${updatedQuest.projectId}`).emit('feed:event', feedItem);

      // Notifications for Assignee and Guild Master
      const notifAdv = db.insertOne('notifications', {
        _id: `notif-${uuidv4().slice(0, 8)}`,
        userId: req.user._id,
        recipientRole: 'Adventurer',
        type: 'QUEST_ASSIGNED',
        category: 'ASSIGNMENT',
        title: 'Quest Accepted',
        message: `You accepted "${updatedQuest.title}". Time to forge the solution!`,
        questId: updatedQuest._id,
        questTitle: updatedQuest.title,
        read: false,
        createdAt: new Date().toISOString(),
      });
      const notifGM = db.insertOne('notifications', {
        _id: `notif-${uuidv4().slice(0, 8)}`,
        userId: 'user-gm-1',
        recipientRole: 'Guild Master',
        type: 'QUEST_ASSIGNED',
        category: 'ASSIGNMENT',
        title: 'Quest Claimed by Adventurer',
        message: `${req.user.name} accepted "${updatedQuest.title}".`,
        questId: updatedQuest._id,
        questTitle: updatedQuest.title,
        read: false,
        createdAt: new Date().toISOString(),
      });
      io.to(`project:${updatedQuest.projectId}`).emit('notification:new', notifAdv);
      io.to(`project:${updatedQuest.projectId}`).emit('notification:new', notifGM);

      res.json(updatedQuest);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // PUT /api/quests/:id/submit - Submit Quest for Guild Master Review
  router.put('/:id/submit', authenticateToken, (req, res) => {
    try {
      const questId = req.params.id;
      const { submissionNotes = '', clientVersion } = req.body;
      const quest = db.findOne('quests', { _id: questId });

      if (!quest) {
        return res.status(404).json({ error: 'Quest not found' });
      }

      // Verification: must be assignee or Guild Master
      if (quest.assigneeId !== req.user._id && req.user.role !== 'Guild Master') {
        return res.status(403).json({ error: 'Only the assigned adventurer can submit this quest' });
      }

      // Version check if provided
      if (clientVersion !== undefined && clientVersion !== quest.version) {
        realtimeCache.recordCollisionPrevented();
        return res.status(409).json({
          error: 'Concurrency Conflict: Quest was modified by another session. Please review latest changes.',
          currentQuest: quest,
        });
      }

      const updatedQuest = db.updateOne('quests', questId, {
        status: 'Under Review',
        submissionNotes,
      });

      const feedItem = db.insertOne('activity_events', {
        _id: `act-${uuidv4().slice(0, 8)}`,
        projectId: updatedQuest.projectId,
        type: 'QUEST_SUBMITTED',
        message: `🛡️ ${req.user.name} submitted Quest: "${updatedQuest.title}" for Guild Master inspection`,
        userId: req.user._id,
        userName: req.user.name,
        questId: updatedQuest._id,
        questTitle: updatedQuest.title,
        timestamp: new Date().toISOString(),
      });

      realtimeCache.invalidateQuestCache(updatedQuest.projectId);
      realtimeCache.recordBroadcast();

      io.to(`project:${updatedQuest.projectId}`).emit('quest:submitted', updatedQuest);
      io.to(`project:${updatedQuest.projectId}`).emit('feed:event', feedItem);

      // Notification for Guild Master inspection
      const notifSubmit = db.insertOne('notifications', {
        _id: `notif-${uuidv4().slice(0, 8)}`,
        userId: 'user-gm-1',
        recipientRole: 'Guild Master',
        type: 'QUEST_SUBMITTED',
        category: 'REVIEW',
        title: 'Deliverables Submitted for Review',
        message: `${req.user.name} submitted deliverables for "${updatedQuest.title}". Inspection requested.`,
        questId: updatedQuest._id,
        questTitle: updatedQuest.title,
        read: false,
        createdAt: new Date().toISOString(),
      });
      io.to(`project:${updatedQuest.projectId}`).emit('notification:new', notifSubmit);

      res.json(updatedQuest);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // PUT /api/quests/:id/review - Guild Master Review (Approve or Reject)
  router.put('/:id/review', authenticateToken, requireRole(['Guild Master']), (req, res) => {
    try {
      const questId = req.params.id;
      const { decision, feedback = '', speedBonus = false } = req.body;

      if (!['approve', 'reject'].includes(decision)) {
        return res.status(400).json({ error: 'Decision must be "approve" or "reject"' });
      }

      const quest = db.findOne('quests', { _id: questId });
      if (!quest) {
        return res.status(404).json({ error: 'Quest not found' });
      }

      if (decision === 'approve') {
        const updatedQuest = db.updateOne('quests', questId, {
          status: 'Completed',
          reviewFeedback: feedback || 'Approved with honours by Guild Master.',
          completedAt: new Date().toISOString(),
        });

        // Award XP and evaluate Level-Up
        const rewardResult = awardQuestXP(updatedQuest.assigneeId, updatedQuest, speedBonus);

        const feedMessage = `🏆 ${req.user.name} (Guild Master) approved Quest "${updatedQuest.title}" for ${updatedQuest.assigneeName} (+${rewardResult.xpAwarded} XP)`;
        const feedItem = db.insertOne('activity_events', {
          _id: `act-${uuidv4().slice(0, 8)}`,
          projectId: updatedQuest.projectId,
          type: 'QUEST_APPROVED',
          message: feedMessage,
          userId: req.user._id,
          userName: req.user.name,
          questId: updatedQuest._id,
          questTitle: updatedQuest.title,
          xpAwarded: rewardResult.xpAwarded,
          timestamp: new Date().toISOString(),
        });

        realtimeCache.invalidateQuestCache(updatedQuest.projectId);
        realtimeCache.recordBroadcast();

        io.to(`project:${updatedQuest.projectId}`).emit('quest:approved', {
          quest: updatedQuest,
          rewardResult,
          feedItem,
        });
        io.to(`project:${updatedQuest.projectId}`).emit('feed:event', feedItem);

        // Notification for Assignee
        const notifApprove = db.insertOne('notifications', {
          _id: `notif-${uuidv4().slice(0, 8)}`,
          userId: updatedQuest.assigneeId,
          recipientRole: 'Adventurer',
          type: 'QUEST_APPROVED',
          category: 'REVIEW',
          title: 'Quest Approved & XP Bestowed!',
          message: `"${updatedQuest.title}" was approved by ${req.user.name}. You earned +${rewardResult.xpAwarded} XP!`,
          questId: updatedQuest._id,
          questTitle: updatedQuest.title,
          xpAwarded: rewardResult.xpAwarded,
          read: false,
          createdAt: new Date().toISOString(),
        });
        io.to(`project:${updatedQuest.projectId}`).emit('notification:new', notifApprove);

        // Check if level up occurred
        if (rewardResult.leveledUp) {
          const levelUpFeed = db.insertOne('activity_events', {
            _id: `act-${uuidv4().slice(0, 8)}`,
            projectId: updatedQuest.projectId,
            type: 'LEVEL_UP',
            message: `🎉 LEVEL UP! ${rewardResult.user.name} reached Level ${rewardResult.newLevel}: ${rewardResult.newTitle}!`,
            userId: rewardResult.user._id,
            userName: rewardResult.user.name,
            newLevel: rewardResult.newLevel,
            timestamp: new Date().toISOString(),
          });

          io.to(`project:${updatedQuest.projectId}`).emit('user:levelup', {
            userId: rewardResult.user._id,
            userName: rewardResult.user.name,
            newLevel: rewardResult.newLevel,
            newTitle: rewardResult.newTitle,
            tierInfo: rewardResult.tierInfo,
          });
          io.to(`project:${updatedQuest.projectId}`).emit('feed:event', levelUpFeed);

          const notifLevel = db.insertOne('notifications', {
            _id: `notif-${uuidv4().slice(0, 8)}`,
            userId: rewardResult.user._id,
            type: 'LEVEL_UP',
            category: 'REWARD',
            title: 'Level Up Sovereign Milestone!',
            message: `Congratulations! You reached Level ${rewardResult.newLevel}: ${rewardResult.newTitle}!`,
            read: false,
            createdAt: new Date().toISOString(),
          });
          io.to(`project:${updatedQuest.projectId}`).emit('notification:new', notifLevel);
        }

        // Broadcast newly unlocked achievements / badges
        if (rewardResult.newBadges && rewardResult.newBadges.length > 0) {
          rewardResult.newBadges.forEach((badgeName) => {
            const achFeed = db.insertOne('activity_events', {
              _id: `act-${uuidv4().slice(0, 8)}`,
              projectId: updatedQuest.projectId,
              type: 'ACHIEVEMENT_UNLOCKED',
              message: `🏆 ACHIEVEMENT UNLOCKED! ${rewardResult.user.name} earned the "${badgeName}" honor!`,
              userId: rewardResult.user._id,
              userName: rewardResult.user.name,
              badge: badgeName,
              timestamp: new Date().toISOString(),
            });

            io.to(`project:${updatedQuest.projectId}`).emit('user:achievement', {
              userId: rewardResult.user._id,
              userName: rewardResult.user.name,
              badge: badgeName,
              questTitle: updatedQuest.title,
            });
            io.to(`project:${updatedQuest.projectId}`).emit('feed:event', achFeed);

            const notifAch = db.insertOne('notifications', {
              _id: `notif-${uuidv4().slice(0, 8)}`,
              userId: rewardResult.user._id,
              type: 'ACHIEVEMENT_UNLOCKED',
              category: 'ACHIEVEMENT',
              title: 'New Guild Honor Inscribed!',
              message: `You earned the "${badgeName}" achievement badge!`,
              badge: badgeName,
              questId: updatedQuest._id,
              questTitle: updatedQuest.title,
              read: false,
              createdAt: new Date().toISOString(),
            });
            io.to(`project:${updatedQuest.projectId}`).emit('notification:new', notifAch);
          });
        }

        // Broadcast sanitized updated user list for leaderboard sync (never leak password hashes)
        const allUsers = db
          .find('users')
          .map(({ password, ...safeUser }) => ({
            ...safeUser,
            tierInfo: getTierInfo(safeUser.xp || 0),
          }))
          .sort((a, b) => (b.xp || 0) - (a.xp || 0));
        io.to(`project:${updatedQuest.projectId}`).emit('users:updated', allUsers);

        return res.json({ quest: updatedQuest, rewardResult });
      } else {
        // Rejection -> moves back to In Progress with feedback
        const updatedQuest = db.updateOne('quests', questId, {
          status: 'In Progress',
          reviewFeedback: feedback || 'Revisions required by Guild Master.',
        });

        const feedItem = db.insertOne('activity_events', {
          _id: `act-${uuidv4().slice(0, 8)}`,
          projectId: updatedQuest.projectId,
          type: 'QUEST_REJECTED',
          message: `⚠️ Quest "${updatedQuest.title}" returned for revision: "${feedback || 'Needs changes'}"`,
          userId: req.user._id,
          userName: req.user.name,
          questId: updatedQuest._id,
          questTitle: updatedQuest.title,
          timestamp: new Date().toISOString(),
        });

        realtimeCache.invalidateQuestCache(updatedQuest.projectId);
        realtimeCache.recordBroadcast();

        io.to(`project:${updatedQuest.projectId}`).emit('quest:rejected', {
          quest: updatedQuest,
          feedItem,
        });
        io.to(`project:${updatedQuest.projectId}`).emit('feed:event', feedItem);

        // Notification for Assignee
        const notifReject = db.insertOne('notifications', {
          _id: `notif-${uuidv4().slice(0, 8)}`,
          userId: updatedQuest.assigneeId,
          recipientRole: 'Adventurer',
          type: 'QUEST_REJECTED',
          category: 'REVIEW',
          title: 'Revisions Requested',
          message: `Guild Master requested revisions on "${updatedQuest.title}": ${feedback || 'Please adjust deliverables.'}`,
          questId: updatedQuest._id,
          questTitle: updatedQuest.title,
          read: false,
          createdAt: new Date().toISOString(),
        });
        io.to(`project:${updatedQuest.projectId}`).emit('notification:new', notifReject);

        return res.json({ quest: updatedQuest });
      }
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // PUT /api/quests/:id - Optimistic Concurrency Control update (Diary Entry 16 & 17)
  router.put('/:id', authenticateToken, (req, res) => {
    try {
      const questId = req.params.id;
      const { clientVersion, title, description, difficulty, xpReward, tags, status, dueDate } = req.body;

      const existingQuest = db.findOne('quests', { _id: questId });
      if (!existingQuest) {
        return res.status(404).json({ error: 'Quest not found' });
      }

      // Optimistic Locking Check: Reject stale writes if client version is behind
      if (clientVersion !== undefined && clientVersion !== existingQuest.version) {
        realtimeCache.recordCollisionPrevented();

        // Broadcast collision alert over WebSocket
        io.to(`project:${existingQuest.projectId}`).emit('concurrency:collision_prevented', {
          questId,
          type: 'EDIT_COLLISION',
          message: `⚠️ Edit Collision Intercepted: Outdated Version ${clientVersion} rejected. Current DB version is ${existingQuest.version}.`,
          userId: req.user._id,
          userName: req.user.name,
          timestamp: new Date().toISOString(),
        });

        return res.status(409).json({
          conflict: true,
          error: 'Edit Collision: This quest was updated by another user while you were making changes.',
          dbVersion: existingQuest.version,
          clientVersion,
          currentQuest: existingQuest,
        });
      }

      // Fields to update
      const updates = {};
      if (title !== undefined) updates.title = title;
      if (description !== undefined) updates.description = description;
      if (difficulty !== undefined) updates.difficulty = difficulty;
      if (xpReward !== undefined) updates.xpReward = xpReward;
      if (tags !== undefined) updates.tags = Array.isArray(tags) ? tags : [tags];
      if (status !== undefined) updates.status = status;
      if (dueDate !== undefined) updates.dueDate = dueDate;

      const updatedQuest = db.updateOne('quests', questId, updates);

      const feedItem = db.insertOne('activity_events', {
        _id: `act-${uuidv4().slice(0, 8)}`,
        projectId: updatedQuest.projectId,
        type: 'QUEST_UPDATED',
        message: `✏️ ${req.user.name} updated details for Quest: "${updatedQuest.title}" (v${updatedQuest.version})`,
        userId: req.user._id,
        userName: req.user.name,
        questId: updatedQuest._id,
        timestamp: new Date().toISOString(),
      });

      realtimeCache.invalidateQuestCache(updatedQuest.projectId);
      realtimeCache.recordBroadcast();

      io.to(`project:${updatedQuest.projectId}`).emit('quest:updated', updatedQuest);
      io.to(`project:${updatedQuest.projectId}`).emit('feed:event', feedItem);

      res.json(updatedQuest);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // DELETE /api/quests/:id (Guild Master only)
  router.delete('/:id', authenticateToken, requireRole(['Guild Master']), (req, res) => {
    try {
      const quest = db.findOne('quests', { _id: req.params.id });
      if (!quest) {
        return res.status(404).json({ error: 'Quest not found' });
      }

      db.deleteOne('quests', req.params.id);
      realtimeCache.invalidateQuestCache(quest.projectId);
      realtimeCache.recordBroadcast();

      io.to(`project:${quest.projectId}`).emit('quest:deleted', { questId: req.params.id });
      res.json({ success: true, message: 'Quest deleted successfully' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET /api/quests/:id/activity
  router.get('/:id/activity', authenticateToken, (req, res) => {
    try {
      const questId = req.params.id;
      const events = db.find('activity_events', { questId });
      events.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      res.json(events);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /api/quests/:id/comments
  router.post('/:id/comments', authenticateToken, (req, res) => {
    try {
      const questId = req.params.id;
      const { text } = req.body;
      if (!text || !text.trim()) {
        return res.status(400).json({ error: 'Comment text is required' });
      }

      const quest = db.findOne('quests', { _id: questId });
      if (!quest) {
        return res.status(404).json({ error: 'Quest not found' });
      }

      const newComment = {
        _id: `cmt-${uuidv4().slice(0, 8)}`,
        userId: req.user._id,
        userName: req.user.name,
        userRole: req.user.role,
        userAvatar: req.user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${req.user.name}`,
        text: text.trim(),
        createdAt: new Date().toISOString(),
      };

      const comments = Array.isArray(quest.comments) ? [...quest.comments, newComment] : [newComment];
      const updatedQuest = db.updateOne('quests', questId, { comments });

      io.to(`project:${quest.projectId}`).emit('quest:comment_added', {
        questId,
        comment: newComment,
      });

      res.status(201).json(newComment);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // PUT /api/quests/:id/checklist
  router.put('/:id/checklist', authenticateToken, (req, res) => {
    try {
      const questId = req.params.id;
      const { checklist } = req.body;

      const quest = db.findOne('quests', { _id: questId });
      if (!quest) {
        return res.status(404).json({ error: 'Quest not found' });
      }

      const updatedQuest = db.updateOne('quests', questId, {
        checklist: Array.isArray(checklist) ? checklist : [],
      });

      io.to(`project:${quest.projectId}`).emit('quest:checklist_updated', {
        questId,
        checklist: updatedQuest.checklist,
      });

      res.json({ checklist: updatedQuest.checklist });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
}
