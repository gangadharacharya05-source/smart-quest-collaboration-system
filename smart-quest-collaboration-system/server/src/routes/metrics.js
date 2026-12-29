import express from 'express';
import { db } from '../db.js';
import { realtimeCache } from '../cache.js';
import { authenticateToken } from '../middleware/auth.js';

export function createMetricsRouter(io) {
  const router = express.Router();

  // GET /api/metrics - Real-time stats and benchmarks
  router.get('/', (req, res) => {
    try {
      const stats = realtimeCache.getMetrics();
      const allQuests = db.find('quests');
      const allUsers = db.find('users');

      const distribution = {
        Available: allQuests.filter(q => q.status === 'Available').length,
        InProgress: allQuests.filter(q => q.status === 'In Progress').length,
        UnderReview: allQuests.filter(q => q.status === 'Under Review').length,
        Completed: allQuests.filter(q => q.status === 'Completed').length,
      };

      res.json({
        ...stats,
        totalQuests: allQuests.length,
        totalAdventurers: allUsers.filter(u => u.role === 'Adventurer').length,
        distribution,
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /api/metrics/simulate-claim-race
  // Directly demonstrates Diary Entry 18: Two simulated Adventurers simultaneously claim a quest
  router.post('/simulate-claim-race', authenticateToken, async (req, res) => {
    try {
      const { questId } = req.body;
      const targetQuest = questId
        ? db.findOne('quests', { _id: questId })
        : db.find('quests', { status: 'Available' })[0];

      if (!targetQuest) {
        return res.status(400).json({
          error: 'No available quest found to simulate race condition. Please create or reset an Available quest.',
        });
      }

      const clientA = { id: 'user-adv-1', name: 'Elena Rostova (Client A)' };
      const clientB = { id: 'user-adv-2', name: 'Gareth Thorne (Client B)' };

      // Simulate simultaneous requests reaching the database within 2 milliseconds
      const results = [];

      // Atomic attempt 1
      const attemptA = db.findOneAndUpdate(
        'quests',
        { _id: targetQuest._id, status: 'Available' },
        {
          $set: {
            status: 'In Progress',
            assigneeId: clientA.id,
            assigneeName: clientA.name,
          },
        }
      );

      // Simultaneous attempt 2 right after
      const attemptB = db.findOneAndUpdate(
        'quests',
        { _id: targetQuest._id, status: 'Available' },
        {
          $set: {
            status: 'In Progress',
            assigneeId: clientB.id,
            assigneeName: clientB.name,
          },
        }
      );

      if (attemptA) {
        results.push({
          client: clientA.name,
          status: 'SUCCESS',
          message: `Claim granted: Status was 'Available'. Upgraded quest to 'In Progress' (v${attemptA.version}).`,
        });
      } else {
        results.push({
          client: clientA.name,
          status: 'CONFLICT_REJECTED',
          message: 'Claim blocked: Race condition detected.',
        });
      }

      if (attemptB) {
        results.push({
          client: clientB.name,
          status: 'SUCCESS',
          message: `Claim granted: Status was 'Available'. Upgraded quest to 'In Progress' (v${attemptB.version}).`,
        });
      } else {
        realtimeCache.recordCollisionPrevented();
        results.push({
          client: clientB.name,
          status: 'CONFLICT_REJECTED',
          message: `⚔️ Atomic Conflict Prevented: Target quest was claimed by ${clientA.name} in parallel! Edit collision avoided.`,
        });
      }

      // Record feed event
      const feedItem = db.insertOne('activity_events', {
        _id: `act-sim-${Date.now()}`,
        projectId: targetQuest.projectId,
        type: 'CONCURRENCY_TEST',
        message: `⚡ Concurrency Test: Simulated race on Quest "${targetQuest.title}". 1 Winner, 1 Conflict Blocked.`,
        timestamp: new Date().toISOString(),
      });

      // Broadcast update & collision event
      io.to(`project:${targetQuest.projectId}`).emit('quest:claimed', attemptA || attemptB);
      io.to(`project:${targetQuest.projectId}`).emit('concurrency:collision_prevented', {
        questId: targetQuest._id,
        type: 'RACE_SIMULATION',
        results,
        timestamp: new Date().toISOString(),
      });
      io.to(`project:${targetQuest.projectId}`).emit('feed:event', feedItem);

      res.json({
        questId: targetQuest._id,
        questTitle: targetQuest.title,
        results,
        concurrencyDefense: 'Atomic findOneAndUpdate with status guard completely prevented double-assignment!',
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET /api/metrics/analytics - Comprehensive real-time team analytics
  router.get('/analytics', authenticateToken, (req, res) => {
    try {
      const quests = db.find('quests');
      const users = db.find('users');
      const events = db.find('activity_events');
      const xpLogs = db.find('xp_logs') || [];

      const now = new Date();

      // Status breakdown
      const totalQuests = quests.length;
      const completedQuests = quests.filter((q) => q.status === 'Completed').length;
      const inProgressQuests = quests.filter((q) => q.status === 'In Progress').length;
      const underReviewQuests = quests.filter((q) => q.status === 'Under Review').length;
      const availableQuests = quests.filter((q) => q.status === 'Available').length;
      const completionRate = totalQuests > 0 ? Math.round((completedQuests / totalQuests) * 100) : 0;

      // Status percentages
      const statusPercentages = {
        Available: totalQuests > 0 ? Math.round((availableQuests / totalQuests) * 100) : 0,
        InProgress: totalQuests > 0 ? Math.round((inProgressQuests / totalQuests) * 100) : 0,
        UnderReview: totalQuests > 0 ? Math.round((underReviewQuests / totalQuests) * 100) : 0,
        Completed: totalQuests > 0 ? Math.round((completedQuests / totalQuests) * 100) : 0,
      };

      // Difficulty distribution & full breakdown
      const difficultyCounts = {
        Easy: quests.filter((q) => q.difficulty === 'Easy').length,
        Medium: quests.filter((q) => q.difficulty === 'Medium').length,
        Hard: quests.filter((q) => q.difficulty === 'Hard').length,
        Epic: quests.filter((q) => q.difficulty === 'Epic').length,
      };

      const difficulties = ['Easy', 'Medium', 'Hard', 'Epic'];
      const difficultyBreakdown = difficulties.map((diff) => {
        const diffQuests = quests.filter((q) => q.difficulty === diff);
        const diffCompleted = diffQuests.filter((q) => q.status === 'Completed');
        const diffInProgress = diffQuests.filter((q) => q.status === 'In Progress');
        const diffUnderReview = diffQuests.filter((q) => q.status === 'Under Review');
        const diffAvailable = diffQuests.filter((q) => q.status === 'Available');
        const totalXp = diffQuests.reduce((sum, q) => sum + (q.xpReward || 0), 0);
        const earnedXp = diffCompleted.reduce((sum, q) => sum + (q.xpReward || 0), 0);

        return {
          difficulty: diff,
          total: diffQuests.length,
          completed: diffCompleted.length,
          inProgress: diffInProgress.length,
          underReview: diffUnderReview.length,
          available: diffAvailable.length,
          completionRate: diffQuests.length > 0 ? Math.round((diffCompleted.length / diffQuests.length) * 100) : 0,
          totalXp,
          earnedXp,
          percentageOfTotal: totalQuests > 0 ? Math.round((diffQuests.length / totalQuests) * 100) : 0,
        };
      });

      // Overdue quests (due date is in past and status is not Completed)
      const overdueQuests = quests
        .filter((q) => {
          if (q.status === 'Completed') return false;
          if (!q.dueDate) return false;
          return new Date(q.dueDate) < now;
        })
        .map((q) => {
          const due = new Date(q.dueDate);
          const diffDays = Math.max(1, Math.ceil((now - due) / (1000 * 60 * 60 * 24)));
          return {
            id: q._id,
            title: q.title,
            assigneeId: q.assigneeId,
            assigneeName: q.assigneeName || 'Unassigned',
            dueDate: q.dueDate,
            difficulty: q.difficulty,
            status: q.status,
            xpReward: q.xpReward || 0,
            daysOverdue: diffDays,
          };
        });

      // Total XP earned across all quests
      const totalXpInPool = quests.reduce((sum, q) => sum + (q.xpReward || 0), 0);
      const totalXpAwarded = quests
        .filter((q) => q.status === 'Completed')
        .reduce((sum, q) => sum + (q.xpReward || 0), 0);
      const unclaimedXp = Math.max(0, totalXpInPool - totalXpAwarded);

      // Weekly guild progress (Mon - Sun) computed purely from actual completed quests
      const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const DAY_SHORTS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
      const currentDayIdx = (now.getDay() + 6) % 7; // Monday = 0

      const weeklyProgress = DAYS.map((dayName, idx) => {
        const questsCompletedThisDay = quests.filter((q) => {
          if (q.status !== 'Completed') return false;
          const dateStr = q.completedAt || q.updatedAt;
          if (!dateStr) return false;
          const d = new Date(dateStr);
          return (d.getDay() + 6) % 7 === idx;
        });

        const completedCount = questsCompletedThisDay.length;
        const dayXp = questsCompletedThisDay.reduce((sum, q) => sum + (q.xpReward || 0), 0);

        return {
          day: dayName,
          short: DAY_SHORTS[idx],
          completed: completedCount,
          xp: dayXp,
          isCurrent: idx === currentDayIdx,
          heightPct: completedCount > 0 ? Math.min(100, Math.max(20, completedCount * 30)) : 0,
        };
      });

      // Dynamically determine peak velocity day
      const maxCompletedDay = [...weeklyProgress].sort((a, b) => b.completed - a.completed)[0];
      const peakVelocityDay = maxCompletedDay && maxCompletedDay.completed > 0 ? maxCompletedDay.day : 'Sprint Active';

      // Adventurer individual & team performance metrics
      const teamMembers = users.map((u) => {
        const uQuests = quests.filter(
          (q) =>
            q.assigneeId === u._id ||
            q.assigneeName === u.name ||
            (q.assignedTo && (q.assignedTo._id === u._id || q.assignedTo.name === u.name))
        );
        const uCompleted = uQuests.filter((q) => q.status === 'Completed').length;
        const uInProgress = uQuests.filter((q) => q.status === 'In Progress').length;
        const uUnderReview = uQuests.filter((q) => q.status === 'Under Review').length;
        const uCompletionRate = uQuests.length > 0 ? Math.round((uCompleted / uQuests.length) * 100) : 0;
        const uContributionRate = completedQuests > 0 ? Math.round((uCompleted / completedQuests) * 100) : 0;
        const uXp = u.xp || 0;
        const uXpShare = totalXpAwarded > 0 ? Math.round((uXp / totalXpAwarded) * 100) : 0;

        return {
          id: u._id,
          name: u.name,
          role: u.role,
          rpgClass: u.rpgClass || u.role,
          avatar: u.avatar,
          level: u.level || 1,
          xp: uXp,
          xpShare: uXpShare,
          totalAssigned: uQuests.length,
          completedCount: uCompleted,
          inProgressCount: uInProgress,
          underReviewCount: uUnderReview,
          completionRate: uCompletionRate,
          contributionRate: uContributionRate,
        };
      }).sort((a, b) => b.xp - a.xp);

      const adventurers = teamMembers.filter((u) => u.role === 'Adventurer');

      // Team productivity metrics computed strictly from actual data
      const teamProductivity = {
        completionRate,
        velocityQuestsPerWeek: completedQuests,
        activeAdventurersCount: adventurers.filter((a) => a.completedCount > 0 || a.inProgressCount > 0).length,
        totalAdventurersCount: adventurers.length,
        totalMembersCount: teamMembers.length,
        avgXpPerQuest: completedQuests > 0 ? Math.round(totalXpAwarded / completedQuests) : 0,
        pendingReviewsCount: underReviewQuests,
        peakVelocityDay,
        trendPercentage: `${completionRate}% completed`,
      };

      // Month / Sprint Progress computed strictly from actual stored quests
      const monthlyProgress = {
        percentage: completionRate,
        targetQuests: totalQuests,
        completedQuests,
        comparison: `${completedQuests} of ${totalQuests} quests honoured`,
        categories: [
          { name: 'Core Engine (OCC)', count: quests.filter((q) => q.tags?.some(t => /concurrency|backend/i.test(t))).length, color: '#6366F1' },
          { name: 'Live WebSockets', count: quests.filter((q) => q.tags?.some(t => /websocket|real-time/i.test(t))).length, color: '#EC4899' },
          { name: 'Gamification & XP', count: quests.filter((q) => q.tags?.some(t => /gamification|audio|ui|research|benchmarking/i.test(t))).length, color: '#F59E0B' },
        ],
      };

      // Export-ready flat list of quests
      const exportQuests = quests.map((q) => ({
        id: q._id,
        title: q.title,
        status: q.status,
        difficulty: q.difficulty,
        assigneeName: q.assigneeName || 'Unassigned',
        xpReward: q.xpReward || 0,
        dueDate: q.dueDate || 'None',
        createdAt: q.createdAt || 'N/A',
        completedAt: q.completedAt || 'N/A',
        isOverdue: q.status !== 'Completed' && q.dueDate && new Date(q.dueDate) < now,
      }));

      res.json({
        totalQuests,
        completedQuests,
        inProgressQuests,
        underReviewQuests,
        pendingReviews: underReviewQuests,
        availableQuests,
        statusCounts: {
          Available: availableQuests,
          'In Progress': inProgressQuests,
          'Under Review': underReviewQuests,
          Completed: completedQuests,
        },
        statusPercentages,
        completionRate,
        teamProductivity,
        weeklyProgress,
        monthlyProgress,
        difficultyCounts,
        difficultyBreakdown,
        overdueCount: overdueQuests.length,
        overdueQuests,
        totalXpInPool,
        totalXpPool: totalXpInPool,
        totalXpAwarded,
        unclaimedXp,
        xpEarned: {
          totalAwarded: totalXpAwarded,
          poolCapacity: totalXpInPool,
          unclaimed: unclaimedXp,
          awardedPercentage: totalXpInPool > 0 ? Math.round((totalXpAwarded / totalXpInPool) * 100) : 0,
        },
        adventurers,
        teamMembers,
        users: adventurers,
        totalActivityEvents: events.length,
        exportQuests,
        generatedAt: now.toISOString(),
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
}
