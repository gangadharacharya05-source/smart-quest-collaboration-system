import jwt from 'jsonwebtoken';
import { db } from '../db.js';


export const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required');
}


export function generateToken(user) {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
      name: user.name,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    const user = db.findOne('users', { _id: decoded.id });
    if (!user) {
      return res.status(403).json({ error: 'User no longer exists' });
    }
    req.user = user;
    next();
  });
}

// Role-based access control middleware (Diary Entry 10)
export function requireRole(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied. Requires one of roles: [${allowedRoles.join(', ')}]. Your role is '${req.user.role}'.`,
      });
    }
    next();
  };
}

// Socket.IO handshake authentication helper (Diary Entry 11)
export function verifySocketToken(token) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = db.findOne('users', { _id: decoded.id });
    return user || null;
  } catch (err) {
    return null;
  }
}
