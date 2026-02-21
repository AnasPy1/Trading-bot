import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Bot, 
  History, 
  Settings as SettingsIcon, 
  LogOut, 
  TrendingUp, 
  Shield, 
  Zap,
  Plus,
  Play,
  Square,
  AlertCircle,
  User
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Dashboard from './pages/Dashboard';
import Bots from './pages/Bots';
import Trades from './pages/Trades';
import Settings from './pages/Settings';
import Login from './pages/Login';

const Layout = ({ children, user, onLogout }: { children: React.ReactNode, user: any, onLogout: () => void }) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 font-sans selection:bg-emerald-500/30">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-[#111] border-r border-white/5 z-50 hidden md:block">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Zap className="w-5 h-5 text-black fill-current" />
          </div>
          <span className="font-bold text-xl tracking-tight">Atlas AI</span>
        </div>

        <nav className="mt-6 px-4 space-y-2">
          <Link to="/" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors text-zinc-400 hover:text-white group">
            <LayoutDashboard className="w-5 h-5 group-hover:text-emerald-400 transition-colors" />
            <span className="font-medium">Dashboard</span>
          </Link>
          <Link to="/bots" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors text-zinc-400 hover:text-white group">
            <Bot className="w-5 h-5 group-hover:text-emerald-400 transition-colors" />
            <span className="font-medium">My Bots</span>
          </Link>
          <Link to="/trades" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors text-zinc-400 hover:text-white group">
            <History className="w-5 h-5 group-hover:text-emerald-400 transition-colors" />
            <span className="font-medium">Trade History</span>
          </Link>
          <div className="pt-4 pb-2 px-4 text-[10px] uppercase tracking-widest text-zinc-600 font-bold">Account</div>
          <Link to="/settings" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors text-zinc-400 hover:text-white group">
            <SettingsIcon className="w-5 h-5 group-hover:text-emerald-400 transition-colors" />
            <span className="font-medium">Settings</span>
          </Link>
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-500/10 transition-colors text-zinc-400 hover:text-red-400 group text-left"
          >
            <LogOut className="w-5 h-5 group-hover:text-red-400 transition-colors" />
            <span className="font-medium">Logout</span>
          </button>
        </nav>

        <div className="absolute bottom-8 left-4 right-4 p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
              <Shield className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">{user?.plan} Plan</div>
              <div className="text-[10px] text-zinc-500">Active & Secure</div>
            </div>
          </div>
          <button className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold rounded-lg transition-all transform active:scale-95">
            Upgrade to Pro
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="md:ml-64 p-4 md:p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Welcome back, {user?.email?.split('@')[0]}</h1>
            <p className="text-zinc-500 text-sm">Your trading bots are performing well today.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-[#111] border border-white/5 rounded-xl">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-medium text-zinc-400">Live Market Feed</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#111] border border-white/5 flex items-center justify-center">
              <User className="w-5 h-5 text-zinc-400" />
            </div>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (savedUser && token) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData: any, token: string) => {
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', token);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
  };

  if (loading) return <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
    <Zap className="w-8 h-8 text-emerald-500 animate-bounce" />
  </div>;

  return (
    <Router>
      <Routes>
        <Route path="/login" element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/" />} />
        <Route 
          path="/*" 
          element={
            user ? (
              <Layout user={user} onLogout={handleLogout}>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/bots" element={<Bots />} />
                  <Route path="/trades" element={<Trades />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="*" element={<Navigate to="/" />} />
                </Routes>
              </Layout>
            ) : (
              <Navigate to="/login" />
            )
          } 
        />
      </Routes>
    </Router>
  );
}
