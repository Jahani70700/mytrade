import React from 'react';
import { CalculationResult, TradeType } from '../types';
import { AlertTriangle, CheckCircle, TrendingUp, Target, ShieldAlert, PlusCircle, Save } from 'lucide-react';

interface ResultsPanelProps {
  results: CalculationResult;
  tradeType: TradeType;
  onRecordTrade: (isWin: boolean) => void;
  onOpenPosition: () => void;
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({ results, tradeType, onRecordTrade, onOpenPosition }) => {
  // If not even an entry price, show an inviting placeholder
  if (!results.isValid) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-gray-500 p-8 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-3xl bg-slate-50 dark:bg-slate-800/30 transition-all duration-500">
        <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mb-4 animate-pulse">
          <TrendingUp size={32} className="text-blue-500/40" />
        </div>
        <h3 className="text-slate-700 dark:text-slate-300 font-bold text-lg mb-2">آماده تحلیل معامله</h3>
        <p className="text-center text-sm leading-relaxed max-w-[250px]">
          نقطه ورود و حجم معامله را وارد کنید تا ابزارهای ثبت معامله ظاهر شوند.
        </p>
      </div>
    );
  }

  const isHighRisk = results.riskCategory === 'High';
  const isExcellent = results.verdict === 'Excellent';
  const canFinalize = results.riskAmount > 0 && results.rewardAmount > 0;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col gap-6 h-full relative overflow-hidden transition-all duration-300">
      {/* Visual Indicator */}
      <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl opacity-10 -mr-16 -mt-16 rounded-full ${isExcellent ? 'bg-green-500' : 'bg-blue-500'}`}></div>

      {/* Header Summary */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
        <h2 className="text-lg font-black text-slate-800 dark:text-white flex items-center gap-2">
          <Save size={20} className="text-blue-500" />
          پنل مدیریت پوزیشن
        </h2>
        <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
          results.verdict === 'Excellent' ? 'bg-green-500/10 text-green-600 border border-green-500/20' :
          results.verdict === 'Good' ? 'bg-blue-500/10 text-blue-600 border border-blue-500/20' :
          results.verdict === 'Weak' ? 'bg-yellow-500/10 text-yellow-600 border border-yellow-500/20' :
          'bg-red-500/10 text-red-600 border border-red-500/20'
        }`}>
          {results.verdict === 'Excellent' ? 'سیگنال حرفه‌ای' : 
           results.verdict === 'Good' ? 'کیفیت خوب' : 
           results.verdict === 'Weak' ? 'نیاز به بازبینی' : 'ریسک بالا'}
        </span>
      </div>

      {/* Key Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/50">
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mb-1">مبلغ ریسک (ضرر)</div>
          <div className="text-xl font-black text-red-600 dark:text-red-400 font-mono" style={{ direction: 'ltr' }}>
            ${results.riskAmount.toLocaleString()}
          </div>
        </div>
        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/50">
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mb-1">مبلغ ریوارد (سود)</div>
          <div className="text-xl font-black text-green-600 dark:text-green-400 font-mono" style={{ direction: 'ltr' }}>
            ${results.rewardAmount.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
         <div className="flex justify-between text-sm">
            <span className="text-slate-500 dark:text-slate-400">نسبت ریسک به ریوارد:</span>
            <span className={`font-bold ${results.rrRatio >= 2 ? 'text-green-500' : 'text-slate-700 dark:text-slate-300'}`}>1 : {results.rrRatio}</span>
         </div>
         <div className="flex justify-between text-sm">
            <span className="text-slate-500 dark:text-slate-400">ریسک در این معامله:</span>
            <span className={`font-bold ${results.riskPercent > 2 ? 'text-red-500' : 'text-green-500'}`}>{results.riskPercent}%</span>
         </div>
      </div>

      {/* Warnings Section */}
      {results.warnings.length > 0 && (
        <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-3">
          {results.warnings.slice(0, 2).map((warn, i) => (
            <div key={i} className="flex items-start gap-2 text-[11px] text-amber-600 dark:text-amber-400 mb-1">
              <AlertTriangle size={12} className="mt-0.5 shrink-0" />
              <span>{warn}</span>
            </div>
          ))}
        </div>
      )}

      {/* ACTION BUTTONS: This is the part you were looking for! */}
      <div className="mt-auto space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        
        {/* Registration Part 1: Temporary (Open Position) */}
        <div className="flex flex-col gap-2">
          <button 
            onClick={onOpenPosition}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-2xl font-black text-sm transition-all active:scale-[0.98] shadow-lg shadow-blue-500/20"
          >
            <PlusCircle size={20} />
            ثبت موقت (افزودن به پوزیشن‌های باز)
          </button>
          <p className="text-[10px] text-slate-400 text-center">پوزیشن در پنل پایین ذخیره می‌شود تا بعداً نتیجه را ثبت کنید.</p>
        </div>

        {/* Registration Part 2: Final (Direct to History) */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-px flex-grow bg-slate-100 dark:bg-slate-800"></div>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">ثبت نهایی فوری</span>
            <div className="h-px flex-grow bg-slate-100 dark:bg-slate-800"></div>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <button 
              disabled={!canFinalize}
              onClick={() => onRecordTrade(true)}
              className={`flex flex-col items-center justify-center gap-1 py-3 rounded-2xl font-bold text-xs transition-all ${
                canFinalize 
                ? 'bg-green-500/10 hover:bg-green-500 text-green-600 hover:text-white border border-green-500/20' 
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed opacity-50'
              }`}
            >
              <CheckCircle size={16} />
              ثبت سود (Win)
            </button>
            <button 
              disabled={!canFinalize}
              onClick={() => onRecordTrade(false)}
              className={`flex flex-col items-center justify-center gap-1 py-3 rounded-2xl font-bold text-xs transition-all ${
                canFinalize 
                ? 'bg-red-500/10 hover:bg-red-500 text-red-600 hover:text-white border border-red-500/20' 
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed opacity-50'
              }`}
            >
              <AlertTriangle size={16} />
              ثبت ضرر (Loss)
            </button>
          </div>
          {!canFinalize && (
            <p className="text-[9px] text-amber-500 text-center animate-pulse">
              * برای ثبت نهایی، تعیین حد سود و ضرر الزامی است.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
