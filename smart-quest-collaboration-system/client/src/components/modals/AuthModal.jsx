import React, { useState } from 'react';
import { Shield, Crown, Sword, X, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function AuthModal() {
  const { authModalOpen, setAuthModalOpen, authMode, setAuthMode, login, register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Adventurer');
  const [rpgClass, setRpgClass] = useState('Shadow Rogue (Full-Stack Dev)');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!authModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      if (authMode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password, role, rpgClass);
      }
      setAuthModalOpen(false);
    } catch (err) {
      setError(err.message || 'Authentication error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#101726] border border-slate-700 rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-5">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-indigo-500 to-amber-500 p-0.5 flex items-center justify-center shadow-lg shadow-indigo-500/20 mb-3">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Sword className="w-6 h-6 text-amber-400 rotate-45" />
            </div>
          </div>
          <h3 className="font-bold text-lg text-white font-cinzel">
            {authMode === 'login' ? 'Enter the Realm' : 'Enlist New Champion'}
          </h3>
          <p className="text-xs text-slate-400">
            {authMode === 'login' ? 'Authenticate into your Smart Quest workspace' : 'Create your hero persona & choose your role'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/50 border border-rose-500/30 text-rose-300 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {authMode === 'register' && (
            <div>
              <label className="block text-slate-300 font-medium mb-1">Champion Name</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="e.g. Arthur Vance"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
                <User className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
              </div>
            </div>
          )}

          <div>
            <label className="block text-slate-300 font-medium mb-1">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="developer@smartquest.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <Mail className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">Password</label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <Lock className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
            </div>
          </div>

          {authMode === 'register' && (
            <>
              <div>
                <label className="block text-slate-300 font-medium mb-1">Guild Role (RBAC)</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('Adventurer')}
                    className={`p-2.5 rounded-xl border text-left flex items-center gap-2 ${
                      role === 'Adventurer'
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <Sword className="w-4 h-4 text-indigo-400" />
                    <div>
                      <div className="font-bold text-xs">Adventurer</div>
                      <div className="text-[10px] text-slate-400">Developer</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('Guild Master')}
                    className={`p-2.5 rounded-xl border text-left flex items-center gap-2 ${
                      role === 'Guild Master'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <Crown className="w-4 h-4 text-amber-400" />
                    <div>
                      <div className="font-bold text-xs">Guild Master</div>
                      <div className="text-[10px] text-slate-400">Project Manager</div>
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">RPG Class / Focus</label>
                <input
                  type="text"
                  placeholder="e.g. Iron Knight (Backend Engineer)"
                  value={rpgClass}
                  onChange={(e) => setRpgClass(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all mt-2"
          >
            {loading ? 'Authenticating...' : authMode === 'login' ? 'Log In to System' : 'Create Hero Persona'}
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-slate-800 text-center text-xs text-slate-400">
          {authMode === 'login' ? (
            <span>
              Need a new hero?{' '}
              <button
                onClick={() => setAuthMode('register')}
                className="text-indigo-400 hover:underline font-semibold"
              >
                Register here
              </button>
            </span>
          ) : (
            <span>
              Already enlisted?{' '}
              <button
                onClick={() => setAuthMode('login')}
                className="text-indigo-400 hover:underline font-semibold"
              >
                Log in here
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
