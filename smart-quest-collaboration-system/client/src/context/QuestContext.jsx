import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { useAuth } from './AuthContext';
import { getSocket } from '../socket';
import { soundFX } from '../utils/audio';

const QuestContext = createContext();

export function QuestProvider({ children }) {
  const { user, token, updateUserProfile } = useAuth();
  const [projectId, setProjectId] = useState('proj-1');
  const [quests, setQuests] = useState([]);
  const [feed, setFeed] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [metrics, setMetrics] = useState({
    averageWebSocketLatencyMs: 0,
    averagePollingIntervalMs: 0,
    latencyReductionPercent: 0,
    recentWebSocketSamples: [],
    totalEventsBroadcast: 0,
    collisionsPreventedCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [conflictData, setConflictData] = useState(null);
  const [levelUpData, setLevelUpData] = useState(null);
  const [achievementUnlockAlert, setAchievementUnlockAlert] = useState(null);
  const [collisionBanner, setCollisionBanner] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [currentPing, setCurrentPing] = useState(0);
  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  // Toggle procedural sound FX
  const toggleSound = () => {
    const nextState = soundFX.toggleSound();
    setSoundEnabled(nextState);
  };

  // Trigger celebration confetti
  const fireConfetti = useCallback(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#6366F1', '#F59E0B', '#10B981', '#EC4899', '#06B6D4'],
      });
    } catch (e) {}
  }, []);

  // Fetch initial data
  const fetchData = useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true);
      const [questsRes, feedRes, metricsRes] = await Promise.all([
        fetch(`/api/quests?projectId=${projectId}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`/api/feed?projectId=${projectId}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`/api/metrics`),
      ]);

      if (questsRes.ok) {
        const qData = await questsRes.json();
        setQuests(qData);
      }
      if (feedRes.ok) {
        const fData = await feedRes.json();
        setFeed(fData);
      }
      if (metricsRes.ok) {
        const mData = await metricsRes.json();
        setMetrics(prev => ({ ...prev, ...mData }));
      }
    } catch (err) {
      console.error('Failed to load quest board data:', err);
    } finally {
      setLoading(false);
    }
  }, [token, projectId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Set up real-time socket listeners
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !token) return;

    // Join project room
    socket.emit('project:join', { projectId });

    // Measure live socket ping on connection and every 5 seconds
    const pingStart = Date.now();
    socket.emit('benchmark:ping', pingStart);

    const pingInterval = setInterval(() => {
      if (socket.connected) {
        socket.emit('benchmark:ping', Date.now());
      }
    }, 5000);

    socket.on('benchmark:pong', ({ measuredLatencyMs }) => {
      setCurrentPing(measuredLatencyMs);
      setMetrics(prev => ({
        ...prev,
        recentWebSocketSamples: [...(prev.recentWebSocketSamples || []).slice(-9), measuredLatencyMs],
      }));
    });

    // Quest real-time events (Diary Entry 12 & 15)
    socket.on('quest:created', (newQuest) => {
      setQuests(prev => {
        if (prev.some(q => q._id === newQuest._id)) return prev;
        return [newQuest, ...prev];
      });
      soundFX.playClaimSound();
    });

    socket.on('quest:updated', (updatedQuest) => {
      setQuests(prev => prev.map(q => (q._id === updatedQuest._id ? updatedQuest : q)));
    });

    socket.on('quest:claimed', (claimedQuest) => {
      setQuests(prev => prev.map(q => (q._id === claimedQuest._id ? claimedQuest : q)));
      soundFX.playClaimSound();
    });

    socket.on('quest:submitted', (submittedQuest) => {
      setQuests(prev => prev.map(q => (q._id === submittedQuest._id ? submittedQuest : q)));
      soundFX.playSubmitSound();
    });

    socket.on('quest:approved', ({ quest, rewardResult }) => {
      setQuests(prev => prev.map(q => (q._id === quest._id ? quest : q)));
      soundFX.playApproveSound();
      fireConfetti();

      // If current logged-in user is the assignee, update their profile state
      if (userRef.current && quest.assigneeId === userRef.current._id && rewardResult && rewardResult.user) {
        updateUserProfile(rewardResult.user);
      }
    });

    socket.on('quest:rejected', ({ quest }) => {
      setQuests(prev => prev.map(q => (q._id === quest._id ? quest : q)));
      soundFX.playConflictBuzz();
    });

    socket.on('quest:deleted', ({ questId }) => {
      setQuests(prev => prev.filter(q => q._id !== questId));
    });

    socket.on('quest:comment_added', ({ questId, comments }) => {
      setQuests(prev => prev.map(q => (q._id === questId ? { ...q, comments } : q)));
    });

    socket.on('quest:checklist_updated', ({ questId, checklist }) => {
      setQuests(prev => prev.map(q => (q._id === questId ? { ...q, checklist } : q)));
    });

    // Activity feed live append (Diary Entry 22)
    socket.on('feed:event', (newEvent) => {
      setFeed(prev => [newEvent, ...prev.slice(0, 50)]);
    });

    // Level-up celebration event (Diary Entry 20 & 21)
    socket.on('user:levelup', (data) => {
      soundFX.playLevelUpSound();
      fireConfetti();
      setLevelUpData(data);
    });

    // Achievement unlock celebration event
    socket.on('user:achievement', (data) => {
      soundFX.playApproveSound();
      fireConfetti();
      setAchievementUnlockAlert(data);
      setTimeout(() => {
        setAchievementUnlockAlert((prev) => (prev === data ? null : prev));
      }, 9000);
    });

    // Online presence sync (Diary Entry 24)
    socket.on('presence:sync', ({ onlineUsers }) => {
      setOnlineUsers(onlineUsers || []);
    });

    // Collision prevented notification (Diary Entry 17 & 18)
    socket.on('concurrency:collision_prevented', (collisionEvent) => {
      soundFX.playConflictBuzz();
      setMetrics(prev => ({
        ...prev,
        collisionsPreventedCount: (prev.collisionsPreventedCount || 0) + 1,
      }));
      setCollisionBanner(collisionEvent);
      setTimeout(() => {
        setCollisionBanner(prev => (prev === collisionEvent ? null : prev));
      }, 7000);
    });

    // Sync response on reconnect (Diary Entry 25)
    socket.on('sync:response', ({ quests: syncedQuests, feed: syncedFeed, onlineUsers: syncedOnline }) => {
      if (syncedQuests) setQuests(syncedQuests);
      if (syncedFeed) setFeed(syncedFeed);
      if (syncedOnline) setOnlineUsers(syncedOnline);
    });

    // Clean up event listeners on unmount (Diary Entry 15: preventing memory leaks)
    return () => {
      clearInterval(pingInterval);
      socket.off('benchmark:pong');
      socket.off('quest:created');
      socket.off('quest:updated');
      socket.off('quest:claimed');
      socket.off('quest:submitted');
      socket.off('quest:approved');
      socket.off('quest:rejected');
      socket.off('quest:deleted');
      socket.off('quest:comment_added');
      socket.off('quest:checklist_updated');
      socket.off('feed:event');
      socket.off('user:levelup');
      socket.off('user:achievement');
      socket.off('presence:sync');
      socket.off('concurrency:collision_prevented');
      socket.off('sync:response');
      socket.emit('project:leave', { projectId });
    };
  }, [token, projectId, fireConfetti, updateUserProfile]);

  // Measure Ping periodically
  const measurePing = () => {
    const socket = getSocket();
    if (socket && socket.connected) {
      socket.emit('benchmark:ping', Date.now());
    }
  };

  // Quest Actions
  const createQuest = async (questData) => {
    try {
      const res = await fetch('/api/quests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...questData, projectId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create quest');
      return data;
    } catch (err) {
      throw err;
    }
  };

  const claimQuest = async (questId) => {
    try {
      const res = await fetch(`/api/quests/${questId}/claim`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (res.status === 409) {
        soundFX.playConflictBuzz();
        throw new Error(data.error || 'Collision: Quest was claimed by someone else!');
      }
      if (!res.ok) throw new Error(data.error || 'Failed to claim quest');
      return data;
    } catch (err) {
      throw err;
    }
  };

  const submitQuest = async (questId, submissionNotes, clientVersion) => {
    try {
      const res = await fetch(`/api/quests/${questId}/submit`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ submissionNotes, clientVersion }),
      });
      const data = await res.json();
      if (res.status === 409) {
        soundFX.playConflictBuzz();
        setConflictData({
          type: 'SUBMISSION_CONFLICT',
          questId,
          error: data.error,
          currentQuest: data.currentQuest,
          clientVersion,
        });
        throw new Error(data.error);
      }
      if (!res.ok) throw new Error(data.error || 'Failed to submit quest');
      return data;
    } catch (err) {
      throw err;
    }
  };

  const reviewQuest = async (questId, decision, feedback, speedBonus = false) => {
    try {
      const res = await fetch(`/api/quests/${questId}/review`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ decision, feedback, speedBonus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to review quest');
      return data;
    } catch (err) {
      throw err;
    }
  };

  const updateQuest = async (questId, updates, clientVersion) => {
    try {
      const res = await fetch(`/api/quests/${questId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...updates, clientVersion }),
      });
      const data = await res.json();
      // Handle Optimistic Concurrency Control Collision (Diary Entry 17)
      if (res.status === 409) {
        soundFX.playConflictBuzz();
        setConflictData({
          type: 'EDIT_CONFLICT',
          questId,
          error: data.error,
          clientVersion,
          dbVersion: data.dbVersion,
          currentQuest: data.currentQuest,
          pendingUpdates: updates,
        });
        throw new Error(data.error);
      }
      if (!res.ok) throw new Error(data.error || 'Failed to update quest');
      return data;
    } catch (err) {
      throw err;
    }
  };

  const deleteQuest = async (questId) => {
    try {
      const res = await fetch(`/api/quests/${questId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete quest');
      return data;
    } catch (err) {
      throw err;
    }
  };

  // Conflict Resolution Handler
  const resolveConflict = async (mode) => {
    if (!conflictData) return;
    if (mode === 'reload') {
      // Sync local board with newest DB data
      await fetchData();
      setConflictData(null);
    } else if (mode === 'force_overwrite') {
      // Send updates with newest version from database
      const newestVersion = conflictData.currentQuest ? conflictData.currentQuest.version : undefined;
      setConflictData(null);
      await updateQuest(conflictData.questId, conflictData.pendingUpdates, newestVersion);
    }
  };

  return (
    <QuestContext.Provider
      value={{
        projectId,
        setProjectId,
        quests,
        feed,
        onlineUsers,
        metrics,
        loading,
        currentPing,
        measurePing,
        createQuest,
        claimQuest,
        submitQuest,
        reviewQuest,
        updateQuest,
        deleteQuest,
        conflictData,
        setConflictData,
        resolveConflict,
        levelUpData,
        setLevelUpData,
        achievementUnlockAlert,
        setAchievementUnlockAlert,
        dismissAchievementAlert: () => setAchievementUnlockAlert(null),
        collisionBanner,
        setCollisionBanner,
        soundEnabled,
        toggleSound,
        refreshData: fetchData,
      }}
    >
      {children}
    </QuestContext.Provider>
  );
}

export function useQuest() {
  return useContext(QuestContext);
}
