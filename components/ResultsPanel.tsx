import React from 'react';
import { CalculationResult, TradeType } from '../types';
import { AlertTriangle, CheckCircle, TrendingUp, Target, ShieldAlert, PlusCircle } from 'lucide-react';

interface ResultsPanelProps {
  results: CalculationResult;
  tradeType: TradeType;
  onRecordTrade: (isWin: boolean) => void;
  onOpenPosition: () => void;
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({ results, tradeType, onRecordTrade, onOpenPosition }) => {
  if (!results.isValid) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-gray-500 p-8 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl bg-slate-50 dark:bg-slate-800/50 transition-colors">
        <TrendingUp size={48} className="mb-4 opacity-20" />
        <p className="text-center text-lg">لطفاً اطلاعات معامله را وارد کنید تا محاسبات انجام شود.</p>
      </div>
    );
  }

  const isHighRisk = results.riskCategory === 'High';
  const isExcellent = results.verdict === 'Excellent';

  // Only show buttons if both TP and SL are calculated
  const canInteract = results.riskAmount > 0 && results.rewardAmount > 0;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-xl border border-slate-200 dark:border-slate-700 flex flex-col gap-6 h-full relative overflow-hidden transition-colors duration-300">
      {/* Background Decor */}
      <div className={`absolute top-0 left-0 w-full h-2 ${isHighRisk ? 'bg-red-500' : isExcellent ? 'bg-green-500' : 'bg-blue-500'}`}></div>

      {/* Header Summary */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-700">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2 transition-colors">
          <TrendingUp size={24} className="text-blue-500 dark:text-blue-400" />
          تحلیل معامله
        </h2>
        <span className={`px-4 py-1 rounded-full text-sm font-bold ${
          results.verdict === 'Excellent' ? 'bg-green-500/10 dark:bg-green-500/20 text-green-600 dark:text-green-400 border border-green-500/30' :
          results.verdict === 'Good' ? 'bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30' :
          results.verdict === 'Weak' ? 'bg-yellow-500/10 dark:bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 border border-yellow-500/30' :
          'bg-red-500/10 dark:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30'
        }`}>
          {results.verdict === 'Excellent' && 'معامله حرفه‌ای ✅'}
          {results.verdict === 'Good' && 'معامله قابل قبول'}
          {results.verdict === 'Weak' && 'معامله ضعیف'}
          {results.verdict === 'Terrible' && 'خطرناک ❌'}
        </span>
      </div>

      {/* Risk / Reward Cards */}
      <div className="grid grid-cols-2 gap-4">
        {/* Risk Card */}
        <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-red-200 dark:border-red-900/30 relative group transition-colors">
          <div className="flex items-center gap-2 text-red-500 dark:text-red-400 mb-2">
            <ShieldAlert size={18} />
            <span className="font-semibold text-sm">ریسک (ضرر)</span>
          </div>
          <div className="text-2xl font-bold text-slate-800 dark:text-white mb-1 transition-colors" style={{ direction: 'ltr' }}>
            ${results.riskAmount.toLocaleString()}
          </div>
          <div className="text-xs text-red-500/70 dark:text-red-400/70">
            {results.slDistance} پوینت فاصله
          </div>
        </div>

        {/* Reward Card */}
        <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-green-200 dark:border-green-900/30 relative group transition-colors">
          <div className="flex items-center gap-2 text-green-500 dark:text-green-400 mb-2">
            <Target size={18} />
            <span className="font-semibold text-sm">ریوارد (سود)</span>
          </div>
          <div className="text-2xl font-bold text-slate-800 dark:text-white mb-1 transition-colors" style={{ direction: 'ltr' }}>
            ${results.rewardAmount.toLocaleString()}
          </div>
          <div className="text-xs text-green-500/70 dark:text-green-400/70">
            {results.tpDistance} پوینت فاصله
          </div>
        </div>
      </div>

      {/* R/R and Risk % */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1 p-3 bg-slate-100 dark:bg-slate-700/30 rounded-lg transition-colors">
          <span className="text-slate-500 dark:text-gray-400 text-xs">نسبت ریسک به ریوارد (R/R)</span>
          <span className={`text-xl font-mono font-bold ${results.rrRatio >= 2 ? 'text-green-600 dark:text-green-400' : results.rrRatio < 1.5 ? 'text-yellow-600 dark:text-yellow-400' : 'text-blue-600 dark:text-blue-400'}`} style={{ direction: 'ltr' }}>
            1 : {results.rrRatio}
          </span>
        </div>
        <div className="flex flex-col gap-1 p-3 bg-slate-100 dark:bg-slate-700/30 rounded-lg transition-colors">
          <span className="text-slate-500 dark:text-gray-400 text-xs">ریسک نسبت به بالانس</span>
          <span className={`text-xl font-mono font-bold ${results.riskPercent > 2 ? 'text-red-600 dark:text-red-500' : results.riskPercent > 1 ? 'text-yellow-600 dark:text-yellow-400' : 'text-green-600 dark:text-green-400'}`} style={{ direction: 'ltr' }}>
            {results.riskPercent}%
          </span>
        </div>
      </div>

      {/* Warnings & Analysis */}
      <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-700 transition-colors">
        <h3 className="text-sm font-bold text-slate-700 dark:text-gray-300 mb-3 border-b border-slate-200 dark:border-slate-800 pb-2">نتیجه‌گیری هوشمند</h3>
        
        {results.warnings.length > 0 ? (
          <div className="space-y-2">
            {results.warnings.map((warn, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 p-2 rounded transition-colors">
                <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />
                <span>{warn}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 p-3 rounded transition-colors">
            <CheckCircle size={18} />
            <span>تبریک! این معامله از نظر مدیریت سرمایه و نسبت ریسک به ریوارد کاملاً منطقی است.</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      {canInteract && (
        <div className="mt-auto pt-4 border-t border-slate-200 dark:border-slate-700">
          <div className="flex flex-col gap-3">
             <button 
              onClick={onOpenPosition}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold transition-all active:scale-95 shadow-lg shadow-blue-500/20 dark:shadow-blue-900/20"
            >
              <PlusCircle size={18} />
              ثبت موقت (باز کردن پوزیشن)
            </button>
            
            <p className="text-[10px] text-slate-500 text-center">یا ثبت مستقیم نتیجه بدون ذخیره موقت:</p>
            
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => onRecordTrade(true)}
                className="flex items-center justify-center gap-2 bg-slate-200 dark:bg-slate-700 hover:bg-green-600 text-slate-700 dark:text-white hover:text-white py-2 rounded-lg text-sm font-medium transition-all"
              >
                ثبت وین (Win)
              </button>
              <button 
                onClick={() => onRecordTrade(false)}
                className="flex items-center justify-center gap-2 bg-slate-200 dark:bg-slate-700 hover:bg-red-600 text-slate-700 dark:text-white hover:text-white py-2 rounded-lg text-sm font-medium transition-all"
              >
                ثبت لاس (Loss)
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};