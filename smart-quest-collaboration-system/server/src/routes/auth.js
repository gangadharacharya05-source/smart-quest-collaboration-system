import express from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db.js';
import { generateToken, authenticateToken } from '../middleware/auth.js';
import { getTierInfo, evaluateUserAchievements, ACHIEVEMENT_DEFINITIONS } from '../gamification.js';

export const authRouter = express.Router();

// POST /api/auth/register
authRouter.post('/register', async (req, res) => {
  try {
    const { name, email, password, rpgClass } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const existing = db.findOne('users', { email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    // SECURITY: Standard registration is strictly restricted to Adventurer role.
    // Normal users cannot grant themselves Guild Master privileges.
    const defaultClass = rpgClass || 'Novice Adventurer (Full-Stack)';

    const newUser = db.insertOne('users', {
      _id: `user-${uuidv4().slice(0, 8)}`,
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'Adventurer', // Fixed: Never allow arbitrary Guild Master role elevation
      rpgClass: defaultClass,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`,
      level: 1,
      xp: 0,
      title: 'Novice Adventurer',
      badges: ['First Step'],
      completedQuestsCount: 0,
      createdAt: new Date().toISOString(),
    });

    const token = generateToken(newUser);
    const tierInfo = getTierInfo(newUser.xp);

    const { password: _, ...userWithoutPass } = newUser;
    res.status(201).json({
      token,
      user: { ...userWithoutPass, tierInfo },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/login
authRouter.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = db.findOne('users', { email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user);
    const tierInfo = getTierInfo(user.xp || 0);

    const { password: _, ...userWithoutPass } = user;
    res.json({
      token,
      user: { ...userWithoutPass, tierInfo },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/me
authRouter.get('/me', authenticateToken, (req, res) => {
  const tierInfo = getTierInfo(req.user.xp || 0);
  const { password: _, ...userWithoutPass } = req.user;
  res.json({ ...userWithoutPass, tierInfo });
});

// GET /api/users - Leaderboard and team member list
authRouter.get('/users', authenticateToken, (req, res) => {
  try {
    const users = db.find('users').map(u => {
      const { password, ...safeUser } = u;
      return {
        ...safeUser,
        tierInfo: getTierInfo(u.xp || 0),
      };
    });

    // Sort by total XP descending for real-time leaderboard
    users.sort((a, b) => (b.xp || 0) - (a.xp || 0));

    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/dev-switch - Developer Testing Persona Switcher
// Strictly restricted to official seed demo accounts for multi-role verification.
const ALLOWED_DEMO_EMAILS = [
  'guildmaster@smartquest.io',
  'elena@smartquest.io',
  'gareth@smartquest.io',
  'lyra@smartquest.io',
];

authRouter.post('/dev-switch', (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !ALLOWED_DEMO_EMAILS.includes(email.toLowerCase())) {
      return res.status(403).json({
        error: 'Persona switching is restricted exclusively to development/demo test accounts.',
      });
    }

    const user = db.findOne('users', { email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ error: 'Demo account not found' });
    }

    const token = generateToken(user);
    const tierInfo = getTierInfo(user.xp || 0);
    const { password: _, ...userWithoutPass } = user;

    res.json({
      token,
      user: { ...userWithoutPass, tierInfo },
      isDevSwitch: true,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/auth/profile - Updates user profile details, strictly barring self-elevation to Guild Master
authRouter.put('/profile', authenticateToken, (req, res) => {
  try {
    const { name, rpgClass, avatar, role } = req.body;

    // SECURITY CHECK: Normal users cannot elevate their role to Guild Master
    if (role && role !== req.user.role) {
      if (req.user.role !== 'Guild Master') {
        return res.status(403).json({
          error: 'Role escalation denied: Normal users cannot grant themselves Guild Master privileges.',
        });
      }
    }

    const updates = {};
    if (name) updates.name = name;
    if (rpgClass) updates.rpgClass = rpgClass;
    if (avatar) updates.avatar = avatar;
    if (role && req.user.role === 'Guild Master') updates.role = role;

    const updatedUser = db.updateOne('users', req.user._id, updates);
    const tierInfo = getTierInfo(updatedUser.xp || 0);
    const { password: _, ...userWithoutPass } = updatedUser;

    res.json({ ...userWithoutPass, tierInfo });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/achievements - Achievement gallery and progress indicators
authRouter.get('/achievements', authenticateToken, (req, res) => {
  try {
    const targetId = req.query.userId || req.user._id;
    const user = db.findOne('users', { _id: targetId });
    if (!user) {
      return res.status(404).json({ error: 'Adventurer not found' });
    }

    const allQuests = db.find('quests') || [];
    const myQuests = allQuests.filter(
      (q) =>
        q.assigneeId === user._id ||
        q.assigneeName === user.name ||
        (q.assignedTo && (q.assignedTo._id === user._id || q.assignedTo.name === user.name))
    );

    const achievements = evaluateUserAchievements(user, myQuests, allQuests);
    const unlockedCount = achievements.filter((a) => a.unlocked).length;
    const totalXpBonus = achievements.reduce((sum, a) => sum + (a.xpBonus || 0), 0);
    const earnedXpBonus = achievements
      .filter((a) => a.unlocked)
      .reduce((sum, a) => sum + (a.xpBonus || 0), 0);
    const overallProgress =
      achievements.length > 0 ? Math.round((unlockedCount / achievements.length) * 100) : 0;

    res.json({
      user: {
        _id: user._id,
        name: user.name,
        role: user.role,
        rpgClass: user.rpgClass,
        avatar: user.avatar,
        level: user.level,
        xp: user.xp,
      },
      achievements,
      totalAchievements: achievements.length,
      unlockedCount,
      lockedCount: achievements.length - unlockedCount,
      totalXpBonus,
      earnedXpBonus,
      overallProgress,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/profile/:userId - Comprehensive Adventurer Profile with contributions & achievements
authRouter.get('/profile/:userId', authenticateToken, (req, res) => {
  try {
    const targetId = req.params.userId === 'me' ? req.user._id : req.params.userId;
    const user = db.findOne('users', { _id: targetId });
    if (!user) {
      return res.status(404).json({ error: 'Adventurer not found' });
    }

    const tierInfo = getTierInfo(user.xp || 0);
    const allQuests = db.find('quests');
    const myQuests = allQuests.filter((q) => q.assigneeId === user._id);
    const completedQuests = myQuests.filter((q) => q.status === 'Completed');
    const inProgressQuests = myQuests.filter((q) => q.status === 'In Progress');
    const underReviewQuests = myQuests.filter((q) => q.status === 'Under Review');
    const allCompletedCount = allQuests.filter((q) => q.status === 'Completed').length;

    // Difficulty breakdown
    const difficultyBreakdown = {
      Easy: completedQuests.filter((q) => q.difficulty === 'Easy').length,
      Medium: completedQuests.filter((q) => q.difficulty === 'Medium').length,
      Hard: completedQuests.filter((q) => q.difficulty === 'Hard').length,
      Epic: completedQuests.filter((q) => q.difficulty === 'Epic').length,
    };

    // Contribution statistics
    const totalTaken = myQuests.length;
    const completionRate = totalTaken > 0 ? Math.round((completedQuests.length / totalTaken) * 100) : 0;
    const guildContributionRate = allCompletedCount > 0 ? Math.round((completedQuests.length / allCompletedCount) * 100) : 0;

    // Weekly contribution bars (Mon - Sun) computed purely from actual completed quests
    const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const DAY_SHORTS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const now = new Date();
    const currentDayIdx = (now.getDay() + 6) % 7; // Monday = 0

    const weeklyProgress = DAYS.map((dayName, idx) => {
      const questsOnDay = completedQuests.filter((q) => {
        const dateStr = q.completedAt || q.updatedAt;
        if (!dateStr) return false;
        const d = new Date(dateStr);
        return (d.getDay() + 6) % 7 === idx;
      });

      const count = questsOnDay.length;
      const dayXp = questsOnDay.reduce((sum, q) => sum + (q.xpReward || 0), 0);

      return {
        day: dayName,
        short: DAY_SHORTS[idx],
        completed: count,
        xp: dayXp,
        isCurrent: idx === currentDayIdx,
        heightPct: count > 0 ? Math.min(100, Math.max(15, count * 35)) : 0,
      };
    });

    // Rich RPG Achievements with real unlock state and progress indicators
    const allAchievements = evaluateUserAchievements(user, myQuests, allQuests);

    // Recent activity events for this adventurer
    const allEvents = db.find('activity_events') || [];
    const recentActivity = allEvents
      .filter((e) => e.userId === user._id || (e.message && e.message.includes(user.name)))
      .slice(-15)
      .reverse();

    const { password: _, ...safeUser } = user;
    res.json({
      user: safeUser,
      tierInfo,
      completedQuests,
      inProgressQuests,
      underReviewQuests,
      achievements: allAchievements,
      recentActivity,
      contributionStats: {
        totalQuestsTaken: totalTaken,
        completedQuestsCount: completedQuests.length,
        inProgressCount: inProgressQuests.length,
        underReviewCount: underReviewQuests.length,
        totalXpEarned: user.xp || 0,
        completionRate,
        guildContributionRate,
        difficultyBreakdown,
        weeklyProgress,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


