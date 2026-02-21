import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Search, 
  Filter, 
  Download,
  Clock,
  ExternalLink,
  Zap,
  History
} from 'lucide-react';
import { motion } from 'motion/react';

export default function Trades() {
  const [trades, setTrades] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchTrades = async () => {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/trades', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setTrades(data);
      setLoading(false);
    };

    fetchTrades();
  }, []);

  const filteredTrades = trades.filter(t => 
    t.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.bot_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="flex items-center justify-center h-64"><Zap className="w-8 h-8 text-emerald-500 animate-spin" /></div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Trade History</h2>
          <p className="text-zinc-500 text-sm">A complete log of all automated transactions.</p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input 
              type="text" 
              placeholder="Search trades..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#111] border border-white/5 rounded-xl py-2.5 pl-11 pr-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
            />
          </div>
          <button className="p-2.5 bg-[#111] border border-white/5 rounded-xl text-zinc-400 hover:text-white transition-all">
            <Filter className="w-5 h-5" />
          </button>
          <button className="p-2.5 bg-[#111] border border-white/5 rounded-xl text-zinc-400 hover:text-white transition-all">
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="bg-[#111] border border-white/5 rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-bottom border-white/5">
                <th className="px-6 py-5 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Type</th>
                <th className="px-6 py-5 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Asset</th>
                <th className="px-6 py-5 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Bot</th>
                <th className="px-6 py-5 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Price</th>
                <th className="px-6 py-5 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Amount</th>
                <th className="px-6 py-5 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Total</th>
                <th className="px-6 py-5 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Time</th>
                <th className="px-6 py-5 text-[10px] font-bold text-zinc-500 uppercase tracking-widest"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredTrades.map((trade) => (
                <motion.tr 
                  key={trade.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-white/[0.02] transition-colors group"
                >
                  <td className="px-6 py-4">
                    <div className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${trade.type === 'BUY' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-400'}`}>
                      {trade.type === 'BUY' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {trade.type}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-white">{trade.symbol}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-zinc-400">{trade.bot_name}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-white font-mono">${trade.price.toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-white font-mono">{trade.amount}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-white font-bold font-mono">${(trade.price * trade.amount).toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(trade.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 text-zinc-600 hover:text-white transition-colors opacity-0 group-hover:opacity-100">
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredTrades.length === 0 && (
          <div className="py-20 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
              <History className="w-8 h-8 text-zinc-600" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">No trades found</h3>
            <p className="text-zinc-500 text-sm max-w-xs mx-auto">
              {searchTerm ? `No results for "${searchTerm}"` : "Your bots haven't executed any trades yet."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
