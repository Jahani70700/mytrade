import React from 'react';
import { History, ArrowUpCircle, ArrowDownCircle, Trash2 } from 'lucide-react';
import { TradeHistoryItem, TradeType } from '../types';

interface TradeHistoryProps {
  history: TradeHistoryItem[];
  onClearHistory: () => void;
}

export const TradeHistory: React.FC<TradeHistoryProps> = ({ history, onClearHistory }) => {
  if (history.length === 0) return null;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-lg mt-6 transition-colors duration-300">
      <div className="flex justify-between items-center mb-4 border-b border-slate-200 dark:border-slate-800 pb-2">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2 transition-colors">
          <History size={20} className="text-purple-500 dark:text-purple-400" />
          تاریخچه معاملات
        </h3>
        <button 
          onClick={onClearHistory}
          className="text-slate-500 hover:text-red-500 transition-colors p-1"
          title="پاک کردن تاریخچه"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
        {history.map((item) => (
          <div 
            key={item.id} 
            className={`flex items-center justify-between p-3 rounded-xl border transition-colors ${
              item.isWin 
                ? 'bg-green-50 dark:bg-green-500/5 border-green-200 dark:border-green-500/20' 
                : 'bg-red-50 dark:bg-red-500/5 border-red-200 dark:border-red-500/20'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-full ${item.isWin ? 'bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400' : 'bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400'}`}>
                {item.tradeType === TradeType.BUY ? <ArrowUpCircle size={18} /> : <ArrowDownCircle size={18} />}
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-sm text-slate-800 dark:text-slate-200 transition-colors">{item.symbol}</span>
                <span className="text-[10px] text-slate-500">
                  {new Date(item.date).toLocaleTimeString('fa-IR')}
                </span>
              </div>
            </div>

            <div className="flex flex-col items-end">
              <span className={`font-mono font-bold text-lg ${item.isWin ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`} style={{ direction: 'ltr' }}>
                {item.isWin ? '+' : '-'}${item.amount.toLocaleString()}
              </span>
              <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                item.isWin ? 'bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400' : 'bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400'
              }`}>
                {item.isWin ? 'WIN' : 'LOSS'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};