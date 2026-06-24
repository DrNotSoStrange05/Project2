import React, { useEffect, useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { logout } from '../store/authSlice';
import { LogOut, LayoutDashboard, Home, User as UserIcon, Sun, Moon } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
    // Default to dark mode for Catalyst's futuristic look
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <div className={`min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col font-sans transition-colors duration-300`}>
      {/* Sleek Glassmorphism Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/70 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo Section */}
            <div className="flex-shrink-0 flex items-center">
              <Link to="/" className="flex items-center space-x-2">
                <span className="text-2xl font-black bg-gradient-to-r from-violet-400 via-fuchsia-500 to-indigo-500 bg-clip-text text-transparent tracking-tight">
                  Catalyst
                </span>
                <span className="text-xs bg-slate-800 border border-slate-700 text-slate-300 font-bold px-2 py-0.5 rounded-full">
                  v2.0
                </span>
              </Link>
            </div>

            {/* Navigation links */}
            <div className="flex items-center space-x-6">
              <nav className="flex items-center space-x-6">
                <Link
                  to="/"
                  className="flex items-center space-x-1.5 text-slate-350 hover:text-white transition-colors text-sm font-medium"
                >
                  <Home size={16} />
                  <span>Home</span>
                </Link>

                {user ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="flex items-center space-x-1.5 text-slate-350 hover:text-white transition-colors text-sm font-medium"
                    >
                      <LayoutDashboard size={16} />
                      <span>Dashboard</span>
                    </Link>

                    {/* Logged in User Indicator */}
                    <div className="flex items-center space-x-3 pl-4 border-l border-slate-800">
                      <div className="text-right hidden sm:block">
                        <p className="text-xs font-semibold text-slate-200">{user.name}</p>
                        <p className="text-[10px] text-fuchsia-400 font-mono tracking-wider uppercase font-bold">
                          {user.role}
                        </p>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold shadow-lg shadow-fuchsia-500/20">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <button
                        onClick={handleLogout}
                        className="p-2 text-slate-455 hover:text-rose-450 hover:bg-slate-850 rounded-full transition-all duration-200"
                        title="Log Out"
                      >
                        <LogOut size={18} />
                      </button>
                    </div>
                  </>
                ) : (
                  <Link
                    to="/login"
                    className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-md shadow-indigo-600/10 transition-all duration-200"
                  >
                    <UserIcon size={16} />
                    <span>Get Started</span>
                  </Link>
                )}
              </nav>

              {/* Theme Toggle Button */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
                title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
              >
                {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-800/60 mt-auto">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <p className="text-sm text-slate-500">
            &copy; 2026 Innovexa Catalyst Marketplace. All rights reserved.
          </p>
          <div className="flex space-x-6 text-xs text-slate-550">
            <a href="#" className="hover:text-slate-350 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-350 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-slate-350 transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;