import React, { createContext, useContext, useState, useEffect } from 'react';
import { initSocket, disconnectSocket } from '../socket';

const AuthContext = createContext();

export const DEMO_ACCOUNTS = [
  {
    name: 'Arthur Vance (Guild Master)',
    email: 'guildmaster@smartquest.io',
    role: 'Guild Master',
    class: 'Grand Paladin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    color: 'amber',
  },
  {
    name: 'Elena Rostova (Adventurer)',
    email: 'elena@smartquest.io',
    role: 'Adventurer',
    class: 'Shadow Rogue (Full-Stack Dev)',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    color: 'indigo',
  },
  {
    name: 'Gareth Thorne (Adventurer)',
    email: 'gareth@smartquest.io',
    role: 'Adventurer',
    class: 'Iron Knight (Backend Engineer)',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    color: 'emerald',
  },
  {
    name: 'Lyra Starling (Adventurer)',
    email: 'lyra@smartquest.io',
    role: 'Adventurer',
    class: 'Arcane Mage (Frontend UI/UX)',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
    color: 'cyan',
  },
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('sq_token'));
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authPage, setAuthPage] = useState('login'); // 'login' | 'register'

  useEffect(() => {
    async function initAuth() {
      try {
        const savedToken = localStorage.getItem('sq_token');
        if (savedToken) {
          try {
            const res = await fetch('/api/auth/me', {
              headers: { Authorization: `Bearer ${savedToken}` },
            });
            if (res.ok) {
              const data = await res.json();
              setUser(data);
              setToken(savedToken);
              try {
                initSocket(savedToken);
              } catch (sockErr) {
                console.warn('Socket connection warning on restore:', sockErr);
              }
              return;
            }
          } catch (err) {
            console.warn('Saved session check failed, falling back to demo login...');
          }
        }
        // Default to Guild Master for instant demo experience
        await login('guildmaster@smartquest.io', 'guild123');
      } catch (err) {
        console.error('Failed to initialize demo session:', err);
      } finally {
        setLoading(false);
      }
    }

    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      localStorage.setItem('sq_token', data.token);
      setToken(data.token);
      setUser(data.user);

      // Reconnect socket with fresh credentials
      try {
        disconnectSocket();
        initSocket(data.token);
      } catch (sockErr) {
        console.warn('Socket connection warning during login:', sockErr);
      }
      return data.user;
    } catch (err) {
      throw err;
    }
  };

  const register = async (name, email, password, role, rpgClass) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role, rpgClass }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      localStorage.setItem('sq_token', data.token);
      setToken(data.token);
      setUser(data.user);

      try {
        disconnectSocket();
        initSocket(data.token);
      } catch (sockErr) {
        console.warn('Socket connection warning during registration:', sockErr);
      }
      return data.user;
    } catch (err) {
      throw err;
    }
  };

  const [isDevMode, setIsDevMode] = useState(() => {
    const saved = localStorage.getItem('sq_dev_mode');
    return saved !== null ? saved === 'true' : true; // Default true in dev setup
  });

  const toggleDevMode = () => {
    setIsDevMode((prev) => {
      const next = !prev;
      localStorage.setItem('sq_dev_mode', String(next));
      return next;
    });
  };

  const quickSwitch = async (email) => {
    if (!isDevMode) {
      throw new Error('Persona switching is disabled in standard user mode.');
    }
    try {
      const res = await fetch('/api/auth/dev-switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Persona switch failed');
      }

      localStorage.setItem('sq_token', data.token);
      setToken(data.token);
      setUser(data.user);

      try {
        disconnectSocket();
        initSocket(data.token);
      } catch (sockErr) {
        console.warn('Socket connection warning during quickSwitch:', sockErr);
      }
      return data.user;
    } catch (err) {
      const isGM = email.includes('guildmaster');
      const pass = isGM ? 'guild123' : 'dev123';
      return await login(email, pass);
    }
  };

  const logout = () => {
    localStorage.removeItem('sq_token');
    setToken(null);
    setUser(null);
    disconnectSocket();
  };

  const updateUserProfile = (updatedUser) => {
    setUser((prev) => ({ ...prev, ...updatedUser }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        quickSwitch,
        updateUserProfile,
        isDevMode,
        toggleDevMode,
        authModalOpen,
        setAuthModalOpen,
        authPage,
        setAuthPage,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
