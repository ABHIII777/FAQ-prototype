import React, { useState, useEffect } from 'react';
import { Link, Outlet, useNavigate, useLocation } from '@tanstack/react-router';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Search, Bell, LogIn, LogOut, Award, HelpCircle
} from 'lucide-react';

export const RootComponent: React.FC = () => {
  const { user, logout, login, register } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { pathname } = useLocation();

  const isLandingOrAuth = pathname === '/' || pathname === '/login' || pathname === '/signup';

  // Search input state
  const [searchVal, setSearchVal] = useState('');

  // Auth modal state
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authError, setAuthError] = useState('');
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });

  // Notifications state
  const [showNotifications, setShowNotifications] = useState(false);

  // Fetch notifications
  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => apiRequest('/notifications'),
    enabled: !!user,
    refetchInterval: 15000, // check every 15s
  });

  const unreadCount = notifications.filter((n: any) => !n.read).length;

  // Mark all notifications read mutation
  const readAllMutation = useMutation({
    mutationFn: () => apiRequest('/notifications/read-all', { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    }
  });

  // Mark single notification read mutation
  const readOneMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/notifications/${id}/read`, { method: 'PATCH' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    }
  });

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', 'light');
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate({ to: '/feed', search: { search: searchVal } });
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (authMode === 'login') {
        await login(formData.email, formData.password);
      } else {
        await register(formData.username, formData.email, formData.password);
      }
      setShowAuthModal(false);
      setFormData({ username: '', email: '', password: '' });
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed');
    }
  };

  const handleNotificationClick = (n: any) => {
    readOneMutation.mutate(n._id);
    setShowNotifications(false);
    navigate({ to: `/faq/${n.faq._id}` });
  };

  if (isLandingOrAuth) {
    return (
      <div className="min-h-screen bg-white text-black flex flex-col">
        <Outlet />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-black flex flex-col transition-colors duration-200">
      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/50 px-4 md:px-8 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-6">
          <Link to="/feed" className="flex items-center gap-2 font-bold text-xl tracking-tight text-indigo-600 dark:text-indigo-400">
            <HelpCircle className="w-7 h-7 text-indigo-600 dark:text-indigo-400 animate-pulse" />
            <span className="bg-gradient-to-r from-indigo-600 to-purple-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-purple-300">
              React & Web Dev FAQ
            </span>
          </Link>
        </div>

        {/* Global Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-xl mx-4 hidden md:block">
          <div className="relative">
            <input
              type="text"
              placeholder="Search subjects, error logs, or tags..."
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800 text-sm pl-10 pr-4 py-2 rounded-full border-0 focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 transition-all outline-none"
            />
            <Search className="absolute left-3.5 top-2.5 w-4.5 h-4.5 text-slate-400" />
          </div>
        </form>

        {/* Action Controls */}
        <div className="flex items-center gap-4">

          {/* Notifications Popover */}
          {user && (
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors relative"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 bg-rose-500 text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden z-50">
                  <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-850">
                    <span className="font-semibold text-sm">Notifications</span>
                    {unreadCount > 0 && (
                      <button 
                        onClick={() => readAllMutation.mutate()}
                        className="text-xs text-indigo-500 hover:text-indigo-600 font-medium"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-slate-400 text-xs">No notifications yet</div>
                    ) : (
                      notifications.map((n: any) => (
                        <div 
                          key={n._id} 
                          onClick={() => handleNotificationClick(n)}
                          className={`p-3 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors flex flex-col gap-1 ${!n.read ? 'bg-indigo-50/40 dark:bg-indigo-950/20' : ''}`}
                        >
                          <div className="flex justify-between items-start">
                            <span className="font-medium text-slate-700 dark:text-slate-200">
                              @{n.sender?.username}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {new Date(n.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-slate-600 dark:text-slate-350">
                            {n.type === 'answer' && `answered your question: "${n.faq?.title}"`}
                            {n.type === 'reply' && `replied to your answer on: "${n.faq?.title}"`}
                            {n.type === 'upvote' && `upvoted your contribution on: "${n.faq?.title}"`}
                            {n.type === 'accepted' && `accepted your answer for: "${n.faq?.title}"`}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* User Profile / Auth Toggle */}
          {user ? (
            <div className="flex items-center gap-3 pl-2 border-l border-slate-200 dark:border-slate-800">
              <div className="flex flex-col items-end text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-200">@{user.username}</span>
                <span className="flex items-center gap-1 text-amber-500 font-bold">
                  <Award className="w-3.5 h-3.5" />
                  {user.reputation}
                </span>
              </div>
              <button 
                onClick={logout}
                className="p-2 rounded-full hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-500 transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => {
                setAuthMode('login');
                setShowAuthModal(true);
              }}
              className="flex items-center gap-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-full font-medium shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 active:scale-95 transition-all"
            >
              <LogIn className="w-4 h-4" />
              <span>Login</span>
            </button>
          )}
        </div>
      </header>

      {/* CORE CONTENT LAYOUT */}
      <div className="flex-1 flex w-full px-4 md:px-8 py-6 gap-6">
        {/* OUTLET FOR PAGES */}
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>

      {/* AUTH MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 relative animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              ✕
            </button>
            
            <h2 className="text-2xl font-bold mb-2">
              {authMode === 'login' ? 'Welcome Back!' : 'Join React & Web Dev FAQ'}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
              {authMode === 'login' 
                ? 'Sign in to access, upvote, and create FAQs.' 
                : 'Create an account to participate in web dev Q&A and share solutions.'}
            </p>

            {authError && (
              <div className="mb-4 bg-rose-50 dark:bg-rose-950/30 text-rose-500 text-xs p-3 rounded-lg border border-rose-200/50 dark:border-rose-900/50">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="dev_coder"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@dev.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-xl text-sm shadow-lg shadow-indigo-600/10 transition-all hover:shadow-indigo-600/20 active:scale-98"
              >
                {authMode === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
              {authMode === 'login' ? (
                <>
                  Don't have an account?{' '}
                  <button 
                    onClick={() => setAuthMode('register')}
                    className="text-indigo-500 hover:underline font-medium"
                  >
                    Register here
                  </button>
                </>
              ) : (
                <>
                  Already registered?{' '}
                  <button 
                    onClick={() => setAuthMode('login')}
                    className="text-indigo-500 hover:underline font-medium"
                  >
                    Log in here
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default RootComponent;
