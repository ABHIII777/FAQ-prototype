import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from '@tanstack/react-router';
import { useAuth } from '../context/AuthContext';
import { HelpCircle, ArrowLeft } from 'lucide-react';

export const SignupComponent: React.FC = () => {
  const { user, register, loading } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // If already logged in, redirect to feed
  useEffect(() => {
    if (user) {
      navigate({ to: '/feed' });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await register(username, email, password);
      navigate({ to: '/feed' });
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-white text-black flex flex-col justify-center items-center px-4">
      <div className="max-w-md w-full space-y-6 bg-white p-6 rounded-2xl">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 font-bold text-xl text-black">
            <HelpCircle className="w-6 h-6 text-black" />
            <span>React & Web Dev FAQ</span>
          </Link>
          <h2 className="text-2xl font-bold tracking-tight">Create developer account</h2>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-600 text-xs p-3 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-black mb-1.5">
              Username
            </label>
            <input
              type="text"
              required
              placeholder="dev_coder"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-black outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-black mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              placeholder="name@dev.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-black outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-black mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-black outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-white hover:bg-slate-50 text-black font-bold rounded-xl border-1.5 border-black transition-all text-sm"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="text-center text-xs space-y-2 pt-2">
          <div>
            Already registered?{' '}
            <Link to="/login" className="font-bold underline text-black">
              Log in here
            </Link>
          </div>
          <div>
            <Link to="/" className="inline-flex items-center gap-1 font-semibold text-black hover:underline">
              <ArrowLeft className="w-3 h-3" />
              <span>Back to landing page</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
export default SignupComponent;
