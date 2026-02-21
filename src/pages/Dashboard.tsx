import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Activity, 
  ArrowUpRight, 
  ArrowDownRight,
  Clock,
  Zap
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

const StatCard = ({ title, value, change, icon: Icon, color }: any) => (
  <div className="bg-[#111] border border-white/5 p-6 rounded-3xl">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-2xl bg-${color}-500/10`}>
        <Icon className={`w-6 h-6 text-${color}-500`} />
      </div>
      <div className={`flex items-center gap-1 text-xs font-bold ${change >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
        {change >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
        {Math.abs(change)}%
      </div>
    </div>
    <div className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-1">{title}</div>
    <div className="text-2xl font-bold text-white tracking-tight">{value}</div>
  </div>
);

export default function Dashboard() {
  const [marketData, setMarketData] = useState<any[]>([]);
  const [trades, setTrades] = useState<any[]>([]);
  const [bots, setBots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      try {
        const [marketRes, tradesRes, botsRes] = await Promise.all([
          fetch('/api/market'),
          fetch('/api/trades', { headers }),
          fetch('/api/bots', { headers })
        ]);

        const market = await marketRes.json();
        const tradesData = await tradesRes.json();
        const botsData = await botsRes.json();

        setMarketData(market.reverse().map((d: any) => ({
          time: new Date(d.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          price: d.price
        })));
        setTrades(tradesData);
        setBots(botsData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const totalBalance = bots.reduce((acc, bot) => acc + bot.balance, 0);
  const initialBalance = bots.reduce((acc, bot) => acc + bot.initial_balance, 0);
  const totalProfit = totalBalance - initialBalance;
  const profitPercentage = initialBalance > 0 ? (totalProfit / initialBalance) * 100 : 0;

  if (loading) return <div className="flex items-center justify-center h-64"><Zap className="w-8 h-8 text-emerald-500 animate-spin" /></div>;

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Portfolio" 
          value={`$${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}`} 
          change={profitPercentage.toFixed(2)} 
          icon={DollarSign} 
          color="emerald" 
        />
        <StatCard 
          title="Active Bots" 
          value={bots.filter(b => b.status === 'active').length} 
          change={0} 
          icon={Activity} 
          color="blue" 
        />
        <StatCard 
          title="Total Trades" 
          value={trades.length} 
          change={12} 
          icon={TrendingUp} 
          color="purple" 
        />
        <StatCard 
          title="Market Volatility" 
          value="High" 
          change={-2.4} 
          icon={Zap} 
          color="orange" 
        />
      </div>

      {/* Main Chart Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-[#111] border border-white/5 rounded-3xl p-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-lg font-bold text-white">BTC/USDT Performance</h3>
              <p className="text-zinc-500 text-sm">Real-time market analysis</p>
            </div>
            <div className="flex gap-2">
              {['1H', '1D', '1W', '1M'].map(t => (
                <button key={t} className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${t === '1H' ? 'bg-emerald-500 text-black' : 'bg-white/5 text-zinc-500 hover:text-white'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={marketData}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis 
                  dataKey="time" 
                  stroke="#ffffff20" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis 
                  stroke="#ffffff20" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  domain={['auto', 'auto']}
                  tickFormatter={(val) => `$${val}`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px' }}
                  itemStyle={{ color: '#10b981' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="price" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorPrice)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-[#111] border border-white/5 rounded-3xl p-8">
          <h3 className="text-lg font-bold text-white mb-6">Recent Trades</h3>
          <div className="space-y-6">
            {trades.slice(0, 5).map((trade) => (
              <div key={trade.id} className="flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-xl ${trade.type === 'BUY' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-400'}`}>
                    {trade.type === 'BUY' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">{trade.symbol}</div>
                    <div className="text-[10px] text-zinc-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(trade.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-sm font-bold ${trade.type === 'BUY' ? 'text-emerald-500' : 'text-red-400'}`}>
                    {trade.type === 'BUY' ? '+' : '-'}{trade.amount}
                  </div>
                  <div className="text-[10px] text-zinc-500">${trade.price.toLocaleString()}</div>
                </div>
              </div>
            ))}
            {trades.length === 0 && (
              <div className="text-center py-12">
                <p className="text-zinc-600 text-sm">No recent trades</p>
              </div>
            )}
          </div>
          <button className="w-full mt-8 py-3 bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white text-xs font-bold rounded-xl transition-all">
            View All History
          </button>
        </div>
      </div>
    </div>
  );
}
