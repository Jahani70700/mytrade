import React from 'react';
import { Layers, ArrowUpCircle, ArrowDownCircle, Check, X, Edit, Trash2 } from 'lucide-react';
import { OpenPosition, TradeType } from '../types';

interface OpenPositionsProps {
  positions: OpenPosition[];
  onFinalize: (id: string, isWin: boolean) => void;
  onEdit: (position: OpenPosition) => void;
  onDelete: (id: string) => void;
}

export const OpenPositions: React.FC<OpenPositionsProps> = ({ positions, onFinalize, onEdit, onDelete }) => {
  if (positions.length === 0) return null;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-lg mt-6 relative overflow-hidden transition-colors duration-300">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 border-b border-slate-200 dark:border-slate-800 pb-2">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2 transition-colors">
          <Layers size={20} className="text-blue-500 dark:text-blue-400" />
          پوزیشن‌های باز (ثبت موقت)
        </h3>
        <span className="bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-bold px-2 py-1 rounded-full">
          {positions.length} فعال
        </span>
      </div>

      <div className="space-y-4">
        {positions.map((pos) => (
          <div 
            key={pos.id} 
            className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 p-4 flex flex-col gap-3 hover:border-blue-400 dark:hover:border-blue-500/30 transition-colors"
          >
            {/* Top Row: Info */}
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${pos.input.tradeType === TradeType.BUY ? 'bg-green-500/10 text-green-600 dark:text-green-400' : 'bg-red-500/10 text-red-600 dark:text-red-400'}`}>
                   {pos.input.tradeType === TradeType.BUY ? <ArrowUpCircle size={20} /> : <ArrowDownCircle size={20} />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800 dark:text-white text-lg transition-colors">{pos.input.symbol}</span>
                    <span className="text-xs text-slate-500 dark:text-slate-500 bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 transition-colors">Lot: {pos.input.lotSize}</span>
                  </div>
                  <div className="flex gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono transition-colors">
                    <span>Entry: <span className="text-slate-800 dark:text-white">{pos.input.entryPrice}</span></span>
                    <span className="text-red-500 dark:text-red-400">SL: {pos.input.stopLoss}</span>
                    <span className="text-green-500 dark:text-green-400">TP: {pos.input.takeProfit}</span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-sm text-gray-500 dark:text-gray-400">P/L Potential</div>
                <div className="flex flex-col font-mono text-sm font-bold" style={{direction: 'ltr'}}>
                  <span className="text-green-600 dark:text-green-400">+{pos.calculations.rewardAmount.toLocaleString()}</span>
                  <span className="text-red-600 dark:text-red-400">-{pos.calculations.riskAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Bottom Row: Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-700/50">
              <div className="flex gap-2">
                 <button 
                  onClick={() => onEdit(pos)}
                  className="flex items-center gap-1 text-xs bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <Edit size={14} />
                  ویرایش
                </button>
                <button 
                  onClick={() => onDelete(pos.id)}
                  className="flex items-center gap-1 text-xs bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-red-500 dark:text-red-400 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => onFinalize(pos.id, false)}
                  className="flex items-center gap-1 text-xs bg-red-100 dark:bg-red-900/20 hover:bg-red-200 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <X size={14} />
                  حد ضرر (SL)
                </button>
                <button 
                  onClick={() => onFinalize(pos.id, true)}
                  className="flex items-center gap-1 text-xs bg-green-100 dark:bg-green-900/20 hover:bg-green-200 dark:hover:bg-green-900/40 border border-green-200 dark:border-green-900/50 text-green-600 dark:text-green-400 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <Check size={14} />
                  حد سود (TP)
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};