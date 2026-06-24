import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { setCredentials, setLoading, setError } from '../store/authSlice';
import { RootState } from '../store';
import { KeyRound, Mail, UserPlus, LogIn, User, AlertCircle, RefreshCw } from 'lucide-react';

const LoginPage: React.FC = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'Client' | 'Freelancer' | 'Admin'>('Freelancer');
  const [localErr, setLocalErr] = useState<string | null>(null);

  const { loading, error } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleToggleMode = () => {
    setIsRegister(!isRegister);
    setLocalErr(null);
    dispatch(setError(null));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalErr(null);
    dispatch(setError(null));

    // Client-side validations
    if (isRegister && name.trim().length < 2) {
      setLocalErr('Name must be at least 2 characters');
      return;
    }
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setLocalErr('Invalid email format');
      return;
    }
    if (password.length < 6) {
      setLocalErr('Password must be at least 6 characters');
      return;
    }

    dispatch(setLoading(true));

    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
      const payload = isRegister ? { name, email, password, role } : { email, password };

      // Base URL points to our backend port 5000
      const response = await axios.post(`http://localhost:5000${endpoint}`, payload);

      const data = response.data;
      dispatch(
        setCredentials({
          user: {
            id: data._id,
            name: data.name,
            email: data.email,
            role: data.role,
          },
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        })
      );

      navigate('/dashboard');
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.[0]?.message || 'Authentication failed';
      dispatch(setError(msg));
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="max-w-md mx-auto my-12 bg-slate-950 p-8 border border-slate-800 rounded-2xl shadow-2xl relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(139,92,246,0.06),transparent_45%)] pointer-events-none rounded-2xl" />

      {/* Header Icon */}
      <div className="mx-auto w-12 h-12 bg-violet-500/10 text-violet-400 rounded-xl flex items-center justify-center mb-6">
        {isRegister ? <UserPlus size={24} /> : <LogIn size={24} />}
      </div>

      <h2 className="text-2xl font-black text-center text-white mb-2">
        {isRegister ? 'Create Catalyst Account' : 'Welcome Back'}
      </h2>
      <p className="text-sm text-slate-400 text-center mb-6">
        {isRegister ? 'Join our high-trust project network' : 'Log in to manage bids and milestones'}
      </p>

      {/* Error Displays */}
      {(localErr || error) && (
        <div className="mb-6 flex items-start space-x-2 bg-rose-500/10 border border-rose-500/20 text-rose-450 p-4 rounded-xl text-sm animate-shake">
          <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
          <span>{localErr || error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
        {isRegister && (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <User size={16} />
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full bg-slate-900/60 border border-slate-800 focus:border-violet-500 rounded-xl py-3 pl-11 pr-4 text-white text-sm outline-none transition-all duration-200"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
              <Mail size={16} />
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-slate-900/60 border border-slate-800 focus:border-violet-500 rounded-xl py-3 pl-11 pr-4 text-white text-sm outline-none transition-all duration-200"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Password
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
              <KeyRound size={16} />
            </span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-900/60 border border-slate-800 focus:border-violet-500 rounded-xl py-3 pl-11 pr-4 text-white text-sm outline-none transition-all duration-200"
            />
          </div>
        </div>

        {isRegister && (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              I am joining as a
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setRole('Freelancer')}
                className={`py-3 rounded-xl border text-sm font-bold transition-all ${
                  role === 'Freelancer'
                    ? 'bg-violet-600/10 border-violet-500 text-violet-400 shadow-md shadow-violet-500/5'
                    : 'bg-slate-900/40 border-slate-800 text-slate-450 hover:border-slate-700'
                }`}
              >
                Freelancer
              </button>
              <button
                type="button"
                onClick={() => setRole('Client')}
                className={`py-3 rounded-xl border text-sm font-bold transition-all ${
                  role === 'Client'
                    ? 'bg-violet-600/10 border-violet-500 text-violet-400 shadow-md shadow-violet-500/5'
                    : 'bg-slate-900/40 border-slate-800 text-slate-450 hover:border-slate-700'
                }`}
              >
                Client
              </button>
            </div>
            {/* Secret role configuration for testing Admin */}
            <div className="flex justify-end mt-1.5">
              <button
                type="button"
                onClick={() => setRole('Admin')}
                className={`text-[10px] uppercase font-mono tracking-wider ${
                  role === 'Admin' ? 'text-indigo-400 font-bold' : 'text-slate-600 hover:text-slate-500'
                }`}
              >
                [ Join as Admin ]
              </button>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center items-center py-3 px-4 mt-6 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/10 disabled:opacity-50 transition-all duration-200 cursor-pointer"
        >
          {loading ? (
            <RefreshCw size={18} className="animate-spin mr-2" />
          ) : isRegister ? (
            'Sign Up'
          ) : (
            'Sign In'
          )}
        </button>
      </form>

      {/* Toggle Account Mode Link */}
      <div className="mt-6 text-center border-t border-slate-900 pt-6 relative z-10">
        <button
          onClick={handleToggleMode}
          className="text-xs text-violet-400 hover:text-violet-300 font-semibold"
        >
          {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
        </button>
      </div>
    </div>
  );
};

export default LoginPage;