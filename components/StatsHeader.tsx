import React from 'react';
import { Wallet, Trophy, Activity, TrendingUp, Sun, Moon } from 'lucide-react';
import { AccountStats } from '../types';

interface StatsHeaderProps {
  stats: AccountStats;
  onBalanceChange: (newBalance: number) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const StatsHeader: React.FC<StatsHeaderProps> = ({ stats, onBalanceChange, theme, onToggleTheme }) => {
  return (
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 sticky top-0 z-50 shadow-sm dark:shadow-xl transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 py-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div className="flex w-full md:w-auto items-center justify-between md:justify-start gap-4">
            {/* Theme Toggle */}
            <button
              onClick={onToggleTheme}
              className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              title={theme === 'dark' ? 'روشن' : 'تاریک'}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* Balance Section (Editable) */}
            <div className="flex items-center gap-3 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 flex-grow md:flex-grow-0 justify-between transition-colors">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <Wallet size={18} className="text-blue-500 dark:text-blue-400" />
                <span className="text-sm font-medium">موجودی کیف پول:</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-green-600 dark:text-green-500 font-bold">$</span>
                <input 
                  type="number" 
                  value={stats.balance}
                  onChange={(e) => onBalanceChange(parseFloat(e.target.value) || 0)}
                  className="bg-transparent text-slate-900 dark:text-white font-mono font-bold text-lg w-28 focus:outline-none border-b border-transparent focus:border-blue-500 text-left transition-colors"
                  style={{ direction: 'ltr' }}
                />
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="flex gap-4 w-full md:w-auto justify-between md:justify-end overflow-x-auto pb-1 md:pb-0">
            
            {/* Win Rate */}
            <div className="flex items-center gap-3 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 min-w-[140px] transition-colors">
              <div className="p-1.5 bg-yellow-500/10 rounded-full">
                <Trophy size={16} className="text-yellow-600 dark:text-yellow-500" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase">Win Rate</span>
                <span className={`text-lg font-bold font-mono ${stats.winRate >= 50 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {stats.winRate}%
                </span>
              </div>
            </div>

            {/* Total Profit/Loss */}
            <div className="flex items-center gap-3 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 min-w-[140px] transition-colors">
              <div className="p-1.5 bg-blue-500/10 rounded-full">
                <TrendingUp size={16} className="text-blue-600 dark:text-blue-500" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase">Net P/L</span>
                <span className={`text-lg font-bold font-mono ${stats.netProfit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`} style={{direction: 'ltr'}}>
                  {stats.netProfit >= 0 ? '+' : ''}{stats.netProfit.toLocaleString()}
                </span>
              </div>
            </div>

             {/* Trades Count */}
             <div className="flex items-center gap-3 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hidden sm:flex transition-colors">
              <div className="p-1.5 bg-purple-500/10 rounded-full">
                <Activity size={16} className="text-purple-600 dark:text-purple-500" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase">Trades</span>
                <span className="text-lg font-bold font-mono text-slate-900 dark:text-white">
                  {stats.totalTrades}
                </span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};