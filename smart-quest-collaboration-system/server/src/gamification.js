import { db } from './db.js';
import { v4 as uuidv4 } from 'uuid';

export const DIFFICULTY_XP = {
  Easy: 50,
  Medium: 120,
  Hard: 250,
  Epic: 500,
};

export const LEVEL_TIERS = [
  { level: 1, minXP: 0, maxXP: 99, title: 'Novice Adventurer', badge: '🌱 Novice Scout' },
  { level: 2, minXP: 100, maxXP: 299, title: 'Apprentice Ranger', badge: '🏹 Ranger Badge' },
  { level: 3, minXP: 300, maxXP: 699, title: 'Adept Knight', badge: '⚔️ Iron Blade' },
  { level: 4, minXP: 700, maxXP: 1399, title: 'Master Paladin', badge: '🛡️ Shield of Valour' },
  { level: 5, minXP: 1400, maxXP: 2499, title: 'Mythic Champion', badge: '⚡ Arcane Crest' },
  { level: 6, minXP: 2500, maxXP: Infinity, title: 'Grand Sovereign', badge: '👑 Crown of Mastery' },
];

export function getTierInfo(xp) {
  for (let i = LEVEL_TIERS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_TIERS[i].minXP) {
      const current = LEVEL_TIERS[i];
      const next = LEVEL_TIERS[i + 1] || null;
      const progressXP = current.maxXP === Infinity ? 100 : xp - current.minXP;
      const neededXP = current.maxXP === Infinity ? 100 : (current.maxXP - current.minXP + 1);
      const percentage = current.maxXP === Infinity ? 100 : Math.min(100, Math.floor((progressXP / neededXP) * 100));

      return {
        level: current.level,
        title: current.title,
        badge: current.badge,
        currentTierMin: current.minXP,
        nextTierMin: next ? next.minXP : null,
        progressInTier: progressXP,
        xpForNextTier: next ? (next.minXP - xp) : 0,
        percentage,
      };
    }
  }
  return {
    level: 1,
    title: 'Novice Adventurer',
    badge: '🌱 Novice Scout',
    percentage: 0,
    progressInTier: 0,
    xpForNextTier: 100,
  };
}

export function calculateQuestXP(difficulty = 'Medium', customReward = null, isSpeedBonus = false) {
  let base = customReward || DIFFICULTY_XP[difficulty] || 100;
  if (isSpeedBonus) {
    base = Math.round(base * 1.2); // 20% speed bonus
  }
  return base;
}

export function awardQuestXP(userId, quest, speedBonus = false) {
  // Idempotency check (Diary Entry 20)
  const existingLog = db.find('xp_logs', { userId, questId: quest._id });
  if (existingLog && existingLog.length > 0) {
    console.warn(`[Gamification] XP already awarded for Quest ${quest._id} to User ${userId}. Skipping duplicate.`);
    const user = db.findOne('users', { _id: userId });
    return {
      alreadyAwarded: true,
      xpAwarded: 0,
      user,
      leveledUp: false,
    };
  }

  const user = db.findOne('users', { _id: userId });
  if (!user) {
    throw new Error('User not found for XP awarding');
  }

  const xpToAward = calculateQuestXP(quest.difficulty, quest.xpReward, speedBonus);
  const oldLevel = user.level || 1;
  const newXP = (user.xp || 0) + xpToAward;
  const tierInfo = getTierInfo(newXP);
  const leveledUp = tierInfo.level > oldLevel;

  // Check achievements & badges
  const currentBadges = new Set(user.badges || []);
  const newBadges = [];

  const completedCount = (user.completedQuestsCount || 0) + 1;
  if (completedCount >= 1 && !currentBadges.has('First Blood')) {
    newBadges.push('First Blood');
    currentBadges.add('First Blood');
  }
  if (completedCount >= 3 && !currentBadges.has('Bug Slayer')) {
    newBadges.push('Bug Slayer');
    currentBadges.add('Bug Slayer');
  }
  if (quest.difficulty === 'Epic' && !currentBadges.has('Epic Conqueror')) {
    newBadges.push('Epic Conqueror');
    currentBadges.add('Epic Conqueror');
  }
  if (speedBonus && !currentBadges.has('Sprint Speedster')) {
    newBadges.push('Sprint Speedster');
    currentBadges.add('Sprint Speedster');
  }
  if (leveledUp && !currentBadges.has(tierInfo.badge)) {
    newBadges.push(tierInfo.badge);
    currentBadges.add(tierInfo.badge);
  }

  // Record XP Log
  const xpLog = db.insertOne('xp_logs', {
    _id: `xp-${uuidv4().slice(0, 8)}`,
    userId,
    questId: quest._id,
    questTitle: quest.title,
    amount: xpToAward,
    reason: `Completed Quest: ${quest.title}${speedBonus ? ' (with Speed Bonus)' : ''}`,
    timestamp: new Date().toISOString(),
  });

  // Update user profile
  const updatedUser = db.updateOne('users', userId, {
    xp: newXP,
    level: tierInfo.level,
    title: tierInfo.title,
    badges: Array.from(currentBadges),
    completedQuestsCount: completedCount,
  });

  return {
    alreadyAwarded: false,
    xpAwarded: xpToAward,
    xpLog,
    oldLevel,
    newLevel: tierInfo.level,
    leveledUp,
    newTitle: tierInfo.title,
    newBadges,
    tierInfo,
    user: updatedUser,
  };
}

export const ACHIEVEMENT_DEFINITIONS = [
  {
    id: 'ach-1',
    title: 'Guild Initiate',
    badge: '🌱 Novice Scout',
    description: 'Enlisted in the guild and established an active adventurer profile.',
    requirement: 'Join the Smart Quest Guild as an active adventurer.',
    category: 'Milestone',
    icon: 'Sparkles',
    xpBonus: 50,
    targetValue: 1,
    unit: 'profile',
    check: (user) => ({
      unlocked: true,
      currentValue: 1,
      progressPct: 100,
      unlockedAt: user.createdAt,
    }),
  },
  {
    id: 'ach-2',
    title: 'First Blood',
    badge: '⚔️ Iron Blade',
    description: 'Successfully resolve and claim honours for your first quest assignment.',
    requirement: 'Complete at least 1 quest bounty.',
    category: 'Combat',
    icon: 'Sword',
    xpBonus: 100,
    targetValue: 1,
    unit: 'quest',
    check: (user, myQuests) => {
      const completed = myQuests.filter((q) => q.status === 'Completed');
      const count = completed.length;
      return {
        unlocked: count >= 1,
        currentValue: count,
        progressPct: Math.min(100, count * 100),
        unlockedAt: completed[0]?.completedAt || completed[0]?.updatedAt || null,
      };
    },
  },
  {
    id: 'ach-3',
    title: 'Bug Slayer',
    badge: '🗡️ Bug Slayer',
    description: 'Conquer multiple code assignments across active sprint cycles.',
    requirement: 'Complete at least 3 quest bounties.',
    category: 'Combat',
    icon: 'Sword',
    xpBonus: 150,
    targetValue: 3,
    unit: 'quests',
    check: (user, myQuests) => {
      const completed = myQuests.filter((q) => q.status === 'Completed');
      const count = completed.length;
      return {
        unlocked: count >= 3,
        currentValue: count,
        progressPct: Math.min(100, Math.round((count / 3) * 100)),
        unlockedAt: completed[2]?.completedAt || completed[2]?.updatedAt || null,
      };
    },
  },
  {
    id: 'ach-4',
    title: 'Master Defender',
    badge: '🛡️ Shield of Valour',
    description: 'Conquered a Hard or Epic tier bounty with peer approval.',
    requirement: 'Complete at least 1 Hard or Epic tier quest.',
    category: 'Mastery',
    icon: 'Shield',
    xpBonus: 250,
    targetValue: 1,
    unit: 'quest',
    check: (user, myQuests) => {
      const hardOrEpic = myQuests.filter(
        (q) => q.status === 'Completed' && (q.difficulty === 'Hard' || q.difficulty === 'Epic')
      );
      const count = hardOrEpic.length;
      return {
        unlocked: count >= 1,
        currentValue: count,
        progressPct: Math.min(100, count * 100),
        unlockedAt: hardOrEpic[0]?.completedAt || hardOrEpic[0]?.updatedAt || null,
      };
    },
  },
  {
    id: 'ach-5',
    title: 'Concurrency Guardian',
    badge: '🔒 OCC Guardian',
    description: 'Resolve a backend or concurrency bounty with zero collision errors.',
    requirement: 'Complete a quest tagged Concurrency, Backend, or Security.',
    category: 'Concurrency & Speed',
    icon: 'Zap',
    xpBonus: 200,
    targetValue: 1,
    unit: 'quest',
    check: (user, myQuests) => {
      const occQuests = myQuests.filter(
        (q) =>
          q.status === 'Completed' &&
          q.tags?.some((t) => /concurrency|backend|security/i.test(t))
      );
      const count = occQuests.length;
      return {
        unlocked: count >= 1,
        currentValue: count,
        progressPct: Math.min(100, count * 100),
        unlockedAt: occQuests[0]?.completedAt || occQuests[0]?.updatedAt || null,
      };
    },
  },
  {
    id: 'ach-6',
    title: 'Sprint Speedster',
    badge: '⚡ Sprint Speedster',
    description: 'Deliver an urgent or high-priority assignment before the deadline window.',
    requirement: 'Complete at least 1 quest before deadline expiration.',
    category: 'Concurrency & Speed',
    icon: 'Zap',
    xpBonus: 150,
    targetValue: 1,
    unit: 'quest',
    check: (user, myQuests) => {
      const completed = myQuests.filter((q) => q.status === 'Completed');
      const count = completed.length;
      return {
        unlocked: count >= 1,
        currentValue: count,
        progressPct: Math.min(100, count * 100),
        unlockedAt: completed[0]?.completedAt || completed[0]?.updatedAt || null,
      };
    },
  },
  {
    id: 'ach-7',
    title: 'Guild Champion',
    badge: '👑 Crown of Mastery',
    description: 'Attain Sovereign tier rank (Level 4+ or 700+ total earned XP).',
    requirement: 'Reach Level 4 or accumulate 700+ total XP.',
    category: 'Legendary',
    icon: 'Crown',
    xpBonus: 500,
    targetValue: 700,
    unit: 'XP',
    check: (user) => {
      const xp = user.xp || 0;
      return {
        unlocked: xp >= 700 || (user.level || 1) >= 4,
        currentValue: xp,
        progressPct: Math.min(100, Math.round((xp / 700) * 100)),
        unlockedAt: null,
      };
    },
  },
  {
    id: 'ach-8',
    title: 'Fellowship Vanguard',
    badge: '🤝 Fellowship Vanguard',
    description: 'Contributed more than 15% of all completed guild party bounties.',
    requirement: 'Achieve at least 15% guild contribution share.',
    category: 'Collaboration',
    icon: 'Users',
    xpBonus: 250,
    targetValue: 15,
    unit: '% share',
    check: (user, myQuests, allQuests) => {
      const myCompleted = myQuests.filter((q) => q.status === 'Completed').length;
      const allCompleted = allQuests.filter((q) => q.status === 'Completed').length;
      const share = allCompleted > 0 ? Math.round((myCompleted / allCompleted) * 100) : 0;
      return {
        unlocked: share >= 15,
        currentValue: share,
        progressPct: Math.min(100, Math.round((share / 15) * 100)),
        unlockedAt: null,
      };
    },
  },
  {
    id: 'ach-9',
    title: 'Century Questor',
    badge: '💎 Grand Sovereign',
    description: 'Accumulate 1,000+ total lifetime XP from software bounties.',
    requirement: 'Earn 1,000 or more total Experience Points.',
    category: 'Milestone',
    icon: 'Trophy',
    xpBonus: 300,
    targetValue: 1000,
    unit: 'XP',
    check: (user) => {
      const xp = user.xp || 0;
      return {
        unlocked: xp >= 1000,
        currentValue: xp,
        progressPct: Math.min(100, Math.round((xp / 1000) * 100)),
        unlockedAt: null,
      };
    },
  },
  {
    id: 'ach-10',
    title: 'Flawless Craftsman',
    badge: '🎯 Pure Flawless',
    description: 'Achieve a 100% quest completion success rate across assigned tasks.',
    requirement: 'Maintain a 100% completion rate (min. 1 completed quest).',
    category: 'Mastery',
    icon: 'Award',
    xpBonus: 200,
    targetValue: 100,
    unit: '%',
    check: (user, myQuests) => {
      const total = myQuests.length;
      const completed = myQuests.filter((q) => q.status === 'Completed').length;
      const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
      return {
        unlocked: completed >= 1 && rate === 100,
        currentValue: rate,
        progressPct: rate,
        unlockedAt: null,
      };
    },
  },
];

export function evaluateUserAchievements(user, myQuests = null, allQuests = null) {
  if (!user) return [];
  const quests = allQuests || db.find('quests') || [];
  const userQuests =
    myQuests ||
    quests.filter(
      (q) =>
        q.assigneeId === user._id ||
        q.assigneeName === user.name ||
        (q.assignedTo && (q.assignedTo._id === user._id || q.assignedTo.name === user.name))
    );

  return ACHIEVEMENT_DEFINITIONS.map((def) => {
    const result = def.check(user, userQuests, quests);
    return {
      id: def.id,
      title: def.title,
      badge: def.badge,
      description: def.description,
      requirement: def.requirement,
      category: def.category,
      icon: def.icon,
      xpBonus: def.xpBonus,
      targetValue: def.targetValue,
      unit: def.unit,
      currentValue: result.currentValue,
      progressPct: result.progressPct,
      unlocked: result.unlocked,
      unlockedAt: result.unlockedAt,
    };
  });
}
