import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bot, 
  Plus, 
  Play, 
  Square, 
  Settings, 
  Trash2, 
  Zap, 
  Activity,
  AlertCircle,
  CheckCircle2,
  X
} from 'lucide-react';

export default function Bots() {
  const [bots, setBots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newBot, setNewBot] = useState({ name: '', strategy: 'EMA_CROSS', initial_balance: 1000 });

  const fetchBots = async () => {
    const token = localStorage.getItem('token');
    const res = await fetch('/api/bots', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    setBots(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchBots();
  }, []);

  const handleToggle = async (id: number) => {
    const token = localStorage.getItem('token');
    await fetch(`/api/bots/${id}/toggle`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchBots();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    await fetch('/api/bots', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify(newBot)
    });
    setShowCreate(false);
    fetchBots();
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Zap className="w-8 h-8 text-emerald-500 animate-spin" /></div>;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Trading Bots</h2>
          <p className="text-zinc-500 text-sm">Manage and monitor your automated strategies.</p>
        </div>
        <button 
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-2xl transition-all transform active:scale-95 shadow-lg shadow-emerald-500/20"
        >
          <Plus className="w-5 h-5" />
          Create New Bot
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {bots.map((bot) => (
          <motion.div 
            key={bot.id}
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#111] border border-white/5 rounded-3xl p-6 hover:border-emerald-500/30 transition-all group"
          >
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${bot.status === 'active' ? 'bg-emerald-500/10 text-emerald-500 animate-pulse' : 'bg-zinc-500/10 text-zinc-500'}`}>
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-white">{bot.name}</h3>
                  <div className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{bot.strategy.replace('_', ' ')}</div>
                </div>
              </div>
              <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${bot.status === 'active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-zinc-500/10 text-zinc-500'}`}>
                {bot.status}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-white/2 p-4 rounded-2xl">
                <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1">Balance</div>
                <div className="text-lg font-bold text-white">${bot.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
              </div>
              <div className="bg-white/2 p-4 rounded-2xl">
                <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1">Profit</div>
                <div className={`text-lg font-bold ${bot.balance >= bot.initial_balance ? 'text-emerald-500' : 'text-red-400'}`}>
                  {bot.balance >= bot.initial_balance ? '+' : ''}{((bot.balance - bot.initial_balance) / bot.initial_balance * 100).toFixed(2)}%
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => handleToggle(bot.id)}
                className={`flex-1 py-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 ${bot.status === 'active' ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20' : 'bg-emerald-500 text-black hover:bg-emerald-400'}`}
              >
                {bot.status === 'active' ? (
                  <><Square className="w-4 h-4 fill-current" /> Stop Bot</>
                ) : (
                  <><Play className="w-4 h-4 fill-current" /> Start Bot</>
                )}
              </button>
              <button className="p-3 bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white rounded-xl transition-all">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        ))}

        {bots.length === 0 && (
          <div className="col-span-full py-20 bg-[#111] border border-dashed border-white/10 rounded-3xl flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
              <Bot className="w-8 h-8 text-zinc-600" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">No active bots</h3>
            <p className="text-zinc-500 text-sm max-w-xs mx-auto mb-8">
              Create your first trading bot to start automating your crypto portfolio.
            </p>
            <button 
              onClick={() => setShowCreate(true)}
              className="px-6 py-3 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl transition-all"
            >
              Get Started
            </button>
          </div>
        )}
      </div>

      {/* Create Bot Modal */}
      <AnimatePresence>
        {showCreate && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreate(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-[#111] border border-white/5 rounded-3xl p-8 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-bold text-white">Create New Bot</h3>
                <button onClick={() => setShowCreate(false)} className="p-2 hover:bg-white/5 rounded-lg text-zinc-500 hover:text-white transition-all">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">Bot Name</label>
                  <input 
                    type="text" 
                    required
                    value={newBot.name}
                    onChange={(e) => setNewBot({...newBot, name: e.target.value})}
                    className="w-full bg-[#1a1a1a] border border-white/5 rounded-xl py-4 px-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
                    placeholder="e.g. Bitcoin Scalper"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">Strategy</label>
                  <select 
                    value={newBot.strategy}
                    onChange={(e) => setNewBot({...newBot, strategy: e.target.value})}
                    className="w-full bg-[#1a1a1a] border border-white/5 rounded-xl py-4 px-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all appearance-none"
                  >
                    <option value="EMA_CROSS">EMA Crossover</option>
                    <option value="RSI_SCALPER">RSI Scalper</option>
                    <option value="AI_GENIUS">Atlas AI Strategy</option>
                    <option value="VOLATILITY_BREAKOUT">Volatility Breakout</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">Initial Capital (USDT)</label>
                  <input 
                    type="number" 
                    required
                    value={newBot.initial_balance}
                    onChange={(e) => setNewBot({...newBot, initial_balance: Number(e.target.value)})}
                    className="w-full bg-[#1a1a1a] border border-white/5 rounded-xl py-4 px-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
                    placeholder="1000"
                  />
                </div>

                <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex gap-4">
                  <div className="p-2 bg-emerald-500/10 rounded-xl h-fit">
                    <AlertCircle className="w-4 h-4 text-emerald-500" />
                  </div>
                  <p className="text-[10px] text-zinc-500 leading-relaxed">
                    By starting this bot, you acknowledge that trading involves risk. 
                    Atlas AI is not responsible for any financial losses. 
                    Ensure your strategy parameters are well-tested.
                  </p>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-4 rounded-xl transition-all shadow-lg shadow-emerald-500/20"
                >
                  Deploy Bot
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
