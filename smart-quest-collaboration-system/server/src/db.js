import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '..', 'data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class StorageEngine {
  constructor() {
    this.collections = {
      users: path.join(DATA_DIR, 'users.json'),
      projects: path.join(DATA_DIR, 'projects.json'),
      quests: path.join(DATA_DIR, 'quests.json'),
      activity_events: path.join(DATA_DIR, 'activity_events.json'),
      xp_logs: path.join(DATA_DIR, 'xp_logs.json'),
      chat_messages: path.join(DATA_DIR, 'chat_messages.json'),
      notifications: path.join(DATA_DIR, 'notifications.json'),
    };
    this.cache = {};
    this.loadAll();
    this.seedDefaultsIfNeeded();
  }

  loadAll() {
    for (const [name, filePath] of Object.entries(this.collections)) {
      if (fs.existsSync(filePath)) {
        try {
          const raw = fs.readFileSync(filePath, 'utf-8');
          this.cache[name] = JSON.parse(raw);
        } catch (err) {
          console.error(`Error loading ${name}:`, err);
          this.cache[name] = [];
        }
      } else {
        this.cache[name] = [];
        this.save(name);
      }
    }
  }

  save(collectionName) {
    const filePath = this.collections[collectionName];
    if (filePath) {
      try {
        fs.writeFileSync(filePath, JSON.stringify(this.cache[collectionName], null, 2), 'utf-8');
      } catch (err) {
        console.error(`Failed to write collection ${collectionName}:`, err);
      }
    }
  }

  // MongoDB-compatible find
  find(collectionName, query = {}) {
    const items = this.cache[collectionName] || [];
    return items.filter(item => {
      for (const [key, val] of Object.entries(query)) {
        if (item[key] !== val) return false;
      }
      return true;
    });
  }

  // MongoDB-compatible findOne
  findOne(collectionName, query = {}) {
    const items = this.cache[collectionName] || [];
    return items.find(item => {
      for (const [key, val] of Object.entries(query)) {
        if (item[key] !== val) return false;
      }
      return true;
    }) || null;
  }

  // Insert item with generated timestamp and version
  insertOne(collectionName, document) {
    const items = this.cache[collectionName] || [];
    const item = {
      ...document,
      version: document.version !== undefined ? document.version : 1,
      createdAt: document.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    items.push(item);
    this.cache[collectionName] = items;
    this.save(collectionName);
    return item;
  }

  // Atomic findOneAndUpdate with Optimistic Concurrency Control
  // Checks all query fields (including status or version) atomically in memory
  findOneAndUpdate(collectionName, query, update, options = { new: true }) {
    const items = this.cache[collectionName] || [];
    const index = items.findIndex(item => {
      for (const [k, v] of Object.entries(query)) {
        if (item[k] !== v) return false;
      }
      return true;
    });

    if (index === -1) {
      return null;
    }

    const currentDoc = items[index];
    let updatedDoc = { ...currentDoc };

    if (update.$set) {
      updatedDoc = { ...updatedDoc, ...update.$set };
    } else {
      updatedDoc = { ...updatedDoc, ...update };
    }

    if (update.$inc) {
      for (const [k, incVal] of Object.entries(update.$inc)) {
        updatedDoc[k] = (updatedDoc[k] || 0) + incVal;
      }
    }

    // Always increment version for optimistic locking if modified
    updatedDoc.version = (currentDoc.version || 1) + 1;
    updatedDoc.updatedAt = new Date().toISOString();

    items[index] = updatedDoc;
    this.cache[collectionName] = items;
    this.save(collectionName);

    return options.new ? updatedDoc : currentDoc;
  }

  // Update item by ID
  updateOne(collectionName, id, updates) {
    const items = this.cache[collectionName] || [];
    const index = items.findIndex(item => item._id === id || item.id === id);
    if (index === -1) return null;

    const currentDoc = items[index];
    const updated = {
      ...currentDoc,
      ...updates,
      version: (currentDoc.version || 1) + 1,
      updatedAt: new Date().toISOString(),
    };
    items[index] = updated;
    this.cache[collectionName] = items;
    this.save(collectionName);
    return updated;
  }

  deleteOne(collectionName, id) {
    const items = this.cache[collectionName] || [];
    const index = items.findIndex(item => item._id === id || item.id === id);
    if (index === -1) return false;
    items.splice(index, 1);
    this.cache[collectionName] = items;
    this.save(collectionName);
    return true;
  }

  seedDefaultsIfNeeded() {
    if (!this.cache.users || this.cache.users.length === 0) {
      const salt = bcrypt.genSaltSync(10);
      const hashedPassGM = bcrypt.hashSync('guild123', salt);
      const hashedPassDev = bcrypt.hashSync('dev123', salt);

      const defaultUsers = [
        {
          _id: 'user-gm-1',
          name: 'Arthur Vance',
          email: 'guildmaster@smartquest.io',
          password: hashedPassGM,
          role: 'Guild Master',
          rpgClass: 'Grand Paladin',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
          level: 10,
          xp: 4500,
          title: 'High Guild Sovereign',
          badges: ['Master Strategist', 'Founding Architect', 'Shield of Valour'],
          completedQuestsCount: 38,
          createdAt: new Date().toISOString(),
        },
        {
          _id: 'user-adv-1',
          name: 'Elena Rostova',
          email: 'elena@smartquest.io',
          password: hashedPassDev,
          role: 'Adventurer',
          rpgClass: 'Shadow Rogue (Full-Stack Dev)',
          avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
          level: 3,
          xp: 420,
          title: 'Adept Knight',
          badges: ['First Blood', 'Bug Slayer', 'Concurrency Hero'],
          completedQuestsCount: 4,
          createdAt: new Date().toISOString(),
        },
        {
          _id: 'user-adv-2',
          name: 'Gareth Thorne',
          email: 'gareth@smartquest.io',
          password: hashedPassDev,
          role: 'Adventurer',
          rpgClass: 'Iron Knight (Backend Engineer)',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
          level: 2,
          xp: 230,
          title: 'Apprentice Ranger',
          badges: ['Sprint Speedster', 'First Blood'],
          completedQuestsCount: 2,
          createdAt: new Date().toISOString(),
        },
        {
          _id: 'user-adv-3',
          name: 'Lyra Starling',
          email: 'lyra@smartquest.io',
          password: hashedPassDev,
          role: 'Adventurer',
          rpgClass: 'Arcane Mage (Frontend UI/UX)',
          avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
          level: 1,
          xp: 80,
          title: 'Novice Adventurer',
          badges: ['UI Wizard'],
          completedQuestsCount: 1,
          createdAt: new Date().toISOString(),
        },
      ];
      this.cache.users = defaultUsers;
      this.save('users');
    }

    if (!this.cache.projects || this.cache.projects.length === 0) {
      this.cache.projects = [
        {
          _id: 'proj-1',
          name: 'Project Excalibur: Zero-Latency Core',
          description: 'Next-generation real-time collaboration engine replacing ticket fatigue with RPG mechanics.',
          guildMasterId: 'user-gm-1',
          guildMasterName: 'Arthur Vance',
          members: ['user-gm-1', 'user-adv-1', 'user-adv-2', 'user-adv-3'],
          createdAt: new Date().toISOString(),
        },
      ];
      this.save('projects');
    }

    if (!this.cache.quests || this.cache.quests.length === 0) {
      this.cache.quests = [
        {
          _id: 'quest-101',
          projectId: 'proj-1',
          title: 'Eradicate Edit Collisions using Optimistic Concurrency Control',
          description: 'Implement a version checking protocol in findOneAndUpdate to intercept simultaneous writes and broadcast collision signals.',
          difficulty: 'Epic',
          xpReward: 500,
          status: 'In Progress',
          tags: ['Concurrency', 'Backend', 'High-Priority'],
          createdBy: 'user-gm-1',
          createdByName: 'Arthur Vance',
          assigneeId: 'user-adv-1',
          assigneeName: 'Elena Rostova',
          version: 2,
          submissionNotes: '',
          reviewFeedback: '',
          createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          _id: 'quest-102',
          projectId: 'proj-1',
          title: 'Benchmark WebSocket Delivery vs HTTP Polling Latency',
          description: 'Measure millisecond delivery intervals between persistent WebSocket frame transfers and asynchronous 5-second polling cycles.',
          difficulty: 'Hard',
          xpReward: 250,
          status: 'Under Review',
          tags: ['Benchmarking', 'WebSockets', 'Research'],
          createdBy: 'user-gm-1',
          createdByName: 'Arthur Vance',
          assigneeId: 'user-adv-2',
          assigneeName: 'Gareth Thorne',
          version: 3,
          submissionNotes: 'Latency test completed with 10 simulated clients. WebSocket achieved avg 8ms delivery compared to 2640ms polling wait window.',
          reviewFeedback: '',
          createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          _id: 'quest-103',
          projectId: 'proj-1',
          title: 'Implement In-Memory Active User Presence Tracker',
          description: 'Maintain persistent socket heartbeat map to broadcast active Guild Masters and Adventurers per project room.',
          difficulty: 'Medium',
          xpReward: 120,
          status: 'Available',
          tags: ['Real-Time', 'Socket.IO', 'Cache'],
          createdBy: 'user-gm-1',
          createdByName: 'Arthur Vance',
          assigneeId: null,
          assigneeName: null,
          version: 1,
          submissionNotes: '',
          reviewFeedback: '',
          createdAt: new Date(Date.now() - 3600000 * 10).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          _id: 'quest-104',
          projectId: 'proj-1',
          title: 'Build Interactive Sound & Level-Up Confetti Effects',
          description: 'Integrate Web Audio synthetics and particle bursts when leveling up or completing high-tier quests.',
          difficulty: 'Easy',
          xpReward: 50,
          status: 'Available',
          tags: ['Gamification', 'Audio', 'UI/UX'],
          createdBy: 'user-gm-1',
          createdByName: 'Arthur Vance',
          assigneeId: null,
          assigneeName: null,
          version: 1,
          submissionNotes: '',
          reviewFeedback: '',
          createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          _id: 'quest-100',
          projectId: 'proj-1',
          title: 'Setup Socket.IO Project Rooms & JWT Handshake Authentication',
          description: 'Secure bidirectional WebSocket connection by verifying bearer token during initial connection handshake.',
          difficulty: 'Medium',
          xpReward: 120,
          status: 'Completed',
          tags: ['Auth', 'WebSockets', 'Security'],
          createdBy: 'user-gm-1',
          createdByName: 'Arthur Vance',
          assigneeId: 'user-adv-1',
          assigneeName: 'Elena Rostova',
          version: 4,
          submissionNotes: 'All sockets authenticated and isolated by projectId.',
          reviewFeedback: 'Flawlessly executed. Tokens validated cleanly on connection.',
          createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];
      this.save('quests');
    }

    if (!this.cache.activity_events || this.cache.activity_events.length === 0) {
      this.cache.activity_events = [
        {
          _id: 'act-1',
          projectId: 'proj-1',
          type: 'QUEST_APPROVED',
          message: 'Arthur Vance (Guild Master) approved Quest #100 for Elena Rostova (+120 XP)',
          userId: 'user-gm-1',
          userName: 'Arthur Vance',
          questId: 'quest-100',
          questTitle: 'Setup Socket.IO Project Rooms & JWT Handshake Authentication',
          timestamp: new Date(Date.now() - 3600000 * 6).toISOString(),
        },
        {
          _id: 'act-2',
          projectId: 'proj-1',
          type: 'LEVEL_UP',
          message: '🎉 Elena Rostova leveled up to Level 3: Adept Knight!',
          userId: 'user-adv-1',
          userName: 'Elena Rostova',
          newLevel: 3,
          timestamp: new Date(Date.now() - 3600000 * 6 + 500).toISOString(),
        },
        {
          _id: 'act-3',
          projectId: 'proj-1',
          type: 'QUEST_SUBMITTED',
          message: '🛡️ Gareth Thorne submitted Quest #102 for Guild Master review',
          userId: 'user-adv-2',
          userName: 'Gareth Thorne',
          questId: 'quest-102',
          questTitle: 'Benchmark WebSocket Delivery vs HTTP Polling Latency',
          timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
        },
        {
          _id: 'act-4',
          projectId: 'proj-1',
          type: 'QUEST_CLAIMED',
          message: '⚔️ Elena Rostova claimed Quest #101: Eradicate Edit Collisions',
          userId: 'user-adv-1',
          userName: 'Elena Rostova',
          questId: 'quest-101',
          questTitle: 'Eradicate Edit Collisions using Optimistic Concurrency Control',
          timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
        },
      ];
      this.save('activity_events');
    }

    if (!this.cache.xp_logs || this.cache.xp_logs.length === 0) {
      this.cache.xp_logs = [
        {
          _id: 'xp-1',
          userId: 'user-adv-1',
          questId: 'quest-100',
          amount: 120,
          reason: 'Quest Completion: Setup Socket.IO Project Rooms & JWT Handshake',
          timestamp: new Date(Date.now() - 3600000 * 6).toISOString(),
        },
      ];
      this.save('xp_logs');
    }

    if (!this.cache.chat_messages || this.cache.chat_messages.length === 0) {
      this.cache.chat_messages = [
        {
          _id: 'chat-1',
          projectId: 'proj-1',
          userId: 'user-gm-1',
          userName: 'Arthur Vance',
          userRole: 'Guild Master',
          userClass: 'Grand Paladin',
          userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
          text: 'Welcome champions to the Project Excalibur sprint! Please inspect the Available quests and review acceptance criteria.',
          timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
        },
        {
          _id: 'chat-2',
          projectId: 'proj-1',
          userId: 'user-adv-1',
          userName: 'Elena Rostova',
          userRole: 'Adventurer',
          userClass: 'Shadow Rogue (Full-Stack Dev)',
          userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
          text: 'Claimed Quest #101. Working on the atomic conditional findOneAndUpdate query to eradicate race condition gaps.',
          timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
        },
        {
          _id: 'chat-3',
          projectId: 'proj-1',
          userId: 'user-adv-2',
          userName: 'Gareth Thorne',
          userRole: 'Adventurer',
          userClass: 'Iron Knight (Backend Engineer)',
          userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
          text: 'Benchmark test completed on my end! Persistent WebSockets are delivering updates in 6ms vs 2500ms polling.',
          timestamp: new Date(Date.now() - 3600000 * 1).toISOString(),
        },
        {
          _id: 'chat-4',
          projectId: 'proj-1',
          userId: 'user-gm-1',
          userName: 'Arthur Vance',
          userRole: 'Guild Master',
          userClass: 'Grand Paladin',
          userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
          text: 'Superb work. Remember the tactical sprint review is live in the War Room!',
          timestamp: new Date(Date.now() - 1800000).toISOString(),
        },
      ];
      this.save('chat_messages');
    }

    if (!this.cache.notifications || this.cache.notifications.length === 0) {
      this.cache.notifications = [
        {
          _id: 'notif-1',
          userId: 'user-gm-1',
          recipientRole: 'Guild Master',
          type: 'QUEST_SUBMITTED',
          title: 'Quest Submitted for Review',
          message: 'Gareth Thorne submitted deliverables for "Benchmark WebSocket Delivery vs HTTP Polling Latency".',
          questId: 'quest-102',
          read: false,
          createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        },
        {
          _id: 'notif-2',
          userId: 'user-adv-1',
          recipientRole: 'Adventurer',
          type: 'XP_AWARDED',
          title: 'XP Bestowed!',
          message: 'Arthur Vance approved Quest #100. You earned +120 XP.',
          questId: 'quest-100',
          read: true,
          createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
        },
        {
          _id: 'notif-3',
          userId: 'all',
          type: 'QUEST_CREATED',
          title: 'New Quest Forged',
          message: 'Arthur Vance forged epic quest: "Eradicate Edit Collisions using Optimistic Concurrency Control".',
          questId: 'quest-101',
          read: false,
          createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        },
      ];
      this.save('notifications');
    }
  }
}

export const db = new StorageEngine();
