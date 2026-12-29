# ⚔️ Smart Quest Collaboration System

**Guide:** Shwetha T J | **Department:** CS & E, ICEAS  
**Project Diary:** Every Monday & Thursday (30 entries implemented)

---

## 🌟 Executive Overview

Modern remote work relies heavily on enterprise tools like Jira and Trello, which focus purely on extrinsic tracking and frequently induce **"ticket fatigue"** among developers. Furthermore, their reliance on standard asynchronous HTTP polling creates structural latency, edit collisions, and silent data overwrites when multiple developers modify tasks simultaneously.

**Smart Quest Collaboration System** is a zero-latency hybrid task platform combining agile tracking with RPG gamification:
1. **Zero-Latency WebSocket Engine:** Persistent bidirectional Socket.IO connections replace polling. State changes broadcast in under 10ms across all connected clients.
2. **Optimistic Concurrency Control (OCC):** Prevents silent overwrites through version tags (`version: N`) on quest documents and atomic database operations. Outdated edits trigger an interactive **Conflict Resolution Dialog**.
3. **Atomic Quest Claiming:** Database-level status guards (`findOneAndUpdate({ _id, status: 'Available' }, ...)`) completely eliminate double-booking race conditions between simultaneous developers.
4. **Hierarchical RBAC Gamification:**
   - **👑 Guild Master (Project Manager):** Forges quests, configures difficulty tiers & XP bounties, inspects code submissions, approves/rejects with speed bonus multipliers.
   - **⚔️ Adventurer (Developer):** Claims open software bounties, commits progress, earns Experience Points (XP), ascends level ranks, and unlocks RPG honors & badges.
5. **Live Activity Feed & Online Presence:** Real-time stream of team milestones, claims, approvals, and level-ups with active room presence tracking.
6. **Built-in Concurrency Lab:** Interactive simulator demonstrating race condition interception and WebSocket vs HTTP polling benchmarks.

---

## 🏗️ Architecture & Technology Stack

| Layer | Technology |
|---|---|
| **Frontend Framework** | React.js 18 + Tailwind CSS + Lucide Icons + Canvas Confetti |
| **Real-Time Engine** | Socket.IO Client (JWT-authenticated handshake, project rooms) |
| **Backend Environment** | Node.js + Express.js |
| **Concurrency Control** | Optimistic Locking (`version` field) + Atomic Conditionals |
| **Gamification Engine** | Experience Points (XP) Calculation + Balanced Level Curve + Idempotency Defense |
| **Audio Synthesizer** | Web Audio API procedural sound synthesizer (claims, level-ups, collision buzz) |
| **Database Tier** | Persistent schema-compliant JSON engine (MongoDB-compatible atomic methods) |

---

## ⚡ Default Hero Personas (Instant Switching)

Use the **"Switch Role"** dropdown on the navigation bar to test multi-client workflows instantaneously in one browser or open multiple tabs:

| Persona | Role | RPG Class | Email | Password |
|---|---|---|---|---|
| **Arthur Vance** | 👑 Guild Master | Grand Paladin | `guildmaster@smartquest.io` | `guild123` |
| **Elena Rostova** | ⚔️ Adventurer | Shadow Rogue (Full-Stack) | `elena@smartquest.io` | `dev123` |
| **Gareth Thorne** | ⚔️ Adventurer | Iron Knight (Backend) | `gareth@smartquest.io` | `dev123` |
| **Lyra Starling** | ⚔️ Adventurer | Arcane Mage (UI/UX) | `lyra@smartquest.io` | `dev123` |

---

## 🚀 Running the Application

### 1. Start the Backend Server (Port 5000)
```powershell
cd smart-quest-collaboration-system/server
npm install
npm start
```
*Health check:* `http://localhost:5000/api/health`

### 2. Start the Frontend Client (Port 3000)
```powershell
cd smart-quest-collaboration-system/client
npm install
npm run dev
```
*Web Application:* `http://localhost:3000/`

---

## 🧪 Interactive Concurrency & Collision Testing

1. Open `http://localhost:3000/` in your browser.
2. Click **"⚡ Concurrency Lab"** in the top navigation bar.
3. **Race Condition Test:** Click *"Trigger 2-Client Race Condition"*.
   - Simulates two Adventurers claiming the exact same quest within 2 milliseconds.
   - You will see Client A succeed while Client B is atomically blocked by OCC with a collision alert banner.
4. **Edit Collision Test:** Open any quest, click the edit icon, toggle *"Simulate Stale Version Collision"*, and submit.
   - The OCC Version Guard detects that `v1 != v2`, rejects the stale write, and opens the **Conflict Resolution Modal** with side-by-side diffing and reload options.
5. **Latency Benchmark:** Switch to the *"WebSocket vs Polling Latency"* tab to visualize the 6ms frame delivery vs 2500ms HTTP polling window.
