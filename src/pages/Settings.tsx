import React, { useState } from 'react';
import { 
  User, 
  Shield, 
  Key, 
  Bell, 
  CreditCard, 
  Zap, 
  CheckCircle2,
  AlertTriangle,
  Save,
  ChevronRight,
  Bot,
  TrendingUp,
  Activity
} from 'lucide-react';
import { motion } from 'motion/react';

const SettingSection = ({ title, description, children }: any) => (
  <div className="bg-[#111] border border-white/5 rounded-3xl p-8 mb-6">
    <div className="mb-6">
      <h3 className="text-lg font-bold text-white">{title}</h3>
      <p className="text-zinc-500 text-sm">{description}</p>
    </div>
    {children}
  </div>
);

export default function Settings() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSave = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }, 1000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Settings</h2>
        <p className="text-zinc-500 text-sm">Manage your account, security, and trading preferences.</p>
      </div>

      {/* Profile Section */}
      <SettingSection 
        title="Profile Information" 
        description="Update your account details and public profile."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">Email Address</label>
            <input 
              type="email" 
              disabled
              value={user.email}
              className="w-full bg-[#1a1a1a] border border-white/5 rounded-xl py-4 px-4 text-zinc-400 cursor-not-allowed"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">Display Name</label>
            <input 
              type="text" 
              defaultValue={user.email?.split('@')[0]}
              className="w-full bg-[#1a1a1a] border border-white/5 rounded-xl py-4 px-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
              placeholder="Your Name"
            />
          </div>
        </div>
      </SettingSection>

      {/* API Keys Section */}
      <SettingSection 
        title="Exchange API Keys" 
        description="Connect your exchange accounts to enable automated trading."
      >
        <div className="space-y-6">
          <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-2xl flex gap-4">
            <div className="p-2 bg-blue-500/10 rounded-xl h-fit">
              <Shield className="w-4 h-4 text-blue-400" />
            </div>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Your API keys are encrypted using AES-256 and stored securely. 
              We recommend using keys with "Trade" permissions enabled but "Withdrawal" disabled.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white/2 rounded-2xl border border-white/5">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-orange-500/10 rounded-xl flex items-center justify-center">
                  <span className="font-bold text-orange-500 text-xs">BN</span>
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Binance</div>
                  <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Connected</div>
                </div>
              </div>
              <button className="text-xs font-bold text-red-400 hover:text-red-300 transition-colors">Disconnect</button>
            </div>

            <button className="w-full py-4 border border-dashed border-white/10 rounded-2xl text-zinc-500 hover:text-white hover:border-white/20 transition-all flex items-center justify-center gap-2 group">
              <Key className="w-4 h-4 group-hover:rotate-12 transition-transform" />
              <span className="text-sm font-bold">Connect New Exchange</span>
            </button>
          </div>
        </div>
      </SettingSection>

      {/* Subscription Section */}
      <SettingSection 
        title="Subscription Plan" 
        description="Manage your billing and subscription tier."
      >
        <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-3xl p-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Zap className="w-8 h-8 text-black fill-current" />
            </div>
            <div>
              <div className="text-xl font-bold text-white">{user.plan?.toUpperCase() || 'FREE'} PLAN</div>
              <div className="text-sm text-zinc-500">Your next billing date is March 21, 2026</div>
            </div>
          </div>
          <button className="px-8 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/20">
            Manage Billing
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { name: 'Max Bots', value: '5/10', icon: Bot },
            { name: 'Monthly Volume', value: '$12.4k', icon: TrendingUp },
            { name: 'API Latency', value: '12ms', icon: Activity }
          ].map((stat, i) => (
            <div key={i} className="bg-white/2 p-4 rounded-2xl border border-white/5">
              <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1">{stat.name}</div>
              <div className="text-lg font-bold text-white">{stat.value}</div>
            </div>
          ))}
        </div>
      </SettingSection>

      {/* Risk Management Section */}
      <SettingSection 
        title="Global Risk Management" 
        description="Set safety limits that apply to all your trading bots."
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Max Daily Loss</label>
                <span className="text-xs font-bold text-red-400">5.0%</span>
              </div>
              <input type="range" className="w-full accent-emerald-500" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Max Position Size</label>
                <span className="text-xs font-bold text-emerald-500">10.0%</span>
              </div>
              <input type="range" className="w-full accent-emerald-500" />
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-red-500/5 border border-red-500/10 rounded-2xl">
            <div className="flex items-center gap-4">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              <div>
                <div className="text-sm font-bold text-white">Emergency Kill Switch</div>
                <div className="text-[10px] text-zinc-500">Instantly close all positions and stop all bots</div>
              </div>
            </div>
            <button className="px-4 py-2 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white text-xs font-bold rounded-lg border border-red-500/20 transition-all">
              Activate
            </button>
          </div>
        </div>
      </SettingSection>

      {/* Footer Actions */}
      <div className="flex justify-end gap-4 pt-4">
        <button className="px-8 py-4 bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white font-bold rounded-2xl transition-all">
          Discard Changes
        </button>
        <button 
          onClick={handleSave}
          disabled={loading}
          className="px-8 py-4 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-bold rounded-2xl transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
          ) : success ? (
            <><CheckCircle2 className="w-5 h-5" /> Saved!</>
          ) : (
            <><Save className="w-5 h-5" /> Save Changes</>
          )}
        </button>
      </div>
    </div>
  );
}

// End of file
