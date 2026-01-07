import React, { useState, useEffect } from 'react';
import { SymbolType, TradeInput, TradeType, CalculationResult, AccountStats, TradeHistoryItem, OpenPosition } from './types';
import { calculateTrade } from './utils/calculations';
import { InputField } from './components/InputField';
import { ResultsPanel } from './components/ResultsPanel';
import { StatsHeader } from './components/StatsHeader';
import { TradeHistory } from './components/TradeHistory';
import { OpenPositions } from './components/OpenPositions';
import { TradingViewChart } from './components/TradingViewChart';
import { ArrowUpCircle, ArrowDownCircle, DollarSign, Activity, Scale, BarChart2, LineChart, Terminal } from 'lucide-react';

const defaultInput: TradeInput = {
  symbol: SymbolType.US30,
  tradeType: TradeType.BUY,
  entryPrice: '',
  stopLoss: '',
  takeProfit: '',
  lotSize: 0.01,
};

const App: React.FC = () => {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem('theme');
      return (saved === 'dark' || saved === 'light') ? saved : 'dark';
    } catch { return 'dark'; }
  });

  const [showChart, setShowChart] = useState(false);

  const [stats, setStats] = useState<AccountStats>(() => {
    try {
      const saved = localStorage.getItem('accountStats');
      return saved ? JSON.parse(saved) : {
        balance: 10000,
        totalTrades: 0,
        wins: 0,
        losses: 0,
        winRate: 0,
        netProfit: 0,
      };
    } catch { return { balance: 10000, totalTrades: 0, wins: 0, losses: 0, winRate: 0, netProfit: 0 }; }
  });

  const [input, setInput] = useState<TradeInput>(() => {
    try {
      const saved = localStorage.getItem('tradeInput');
      return saved ? JSON.parse(saved) : defaultInput;
    } catch { return defaultInput; }
  });

  const [openPositions, setOpenPositions] = useState<OpenPosition[]>(() => {
    try {
      const saved = localStorage.getItem('openPositions');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [history, setHistory] = useState<TradeHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('tradeHistory');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [results, setResults] = useState<CalculationResult>({
    slDistance: 0,
    tpDistance: 0,
    riskAmount: 0,
    rewardAmount: 0,
    rrRatio: 0,
    riskPercent: 0,
    riskCategory: 'Low',
    warnings: [],
    verdict: 'Weak',
    isValid: false,
  });

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [theme]);

  useEffect(() => localStorage.setItem('accountStats', JSON.stringify(stats)), [stats]);
  useEffect(() => localStorage.setItem('tradeInput', JSON.stringify(input)), [input]);
  useEffect(() => localStorage.setItem('openPositions', JSON.stringify(openPositions)), [openPositions]);
  useEffect(() => localStorage.setItem('tradeHistory', JSON.stringify(history)), [history]);

  useEffect(() => {
    const calc = calculateTrade(input, stats.balance);
    setResults(calc);
  }, [input, stats.balance]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const resetForm = () => {
    setInput({
      ...defaultInput,
      symbol: input.symbol,
      lotSize: input.lotSize
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setInput(prev => ({ ...prev, [name]: value }));
  };

  const handleTypeSelect = (type: TradeType) => setInput(prev => ({ ...prev, tradeType: type }));
  const handleBalanceChange = (newBalance: number) => setStats(prev => ({ ...prev, balance: newBalance }));

  const handleRecordImmediateTrade = (isWin: boolean) => {
    const pnlAmount = isWin ? results.rewardAmount : results.riskAmount;
    finalizeTradeStats(pnlAmount, isWin, input.symbol, input.tradeType);
    resetForm();
  };

  const handleOpenPosition = () => {
    if (!results.isValid) return;
    const newPosition: OpenPosition = {
      id: Date.now().toString(),
      input: { ...input },
      calculations: { ...results },
      date: Date.now(),
    };
    setOpenPositions(prev => [newPosition, ...prev]);
    resetForm();
  };

  const handleEditOpenPosition = (position: OpenPosition) => {
    setInput(position.input);
    setOpenPositions(prev => prev.filter(p => p.id !== position.id));
  };

  const handleDeleteOpenPosition = (id: string) => setOpenPositions(prev => prev.filter(p => p.id !== id));

  const handleFinalizeOpenPosition = (id: string, isWin: boolean) => {
    const position = openPositions.find(p => p.id === id);
    if (!position) return;
    const pnlAmount = isWin ? position.calculations.rewardAmount : position.calculations.riskAmount;
    finalizeTradeStats(pnlAmount, isWin, position.input.symbol, position.input.tradeType);
    setOpenPositions(prev => prev.filter(p => p.id !== id));
  };

  const finalizeTradeStats = (amount: number, isWin: boolean, symbol: SymbolType, tradeType: TradeType) => {
    const netChange = isWin ? amount : -amount;
    setStats(prev => {
      const newWins = isWin ? prev.wins + 1 : prev.wins;
      const newLosses = !isWin ? prev.losses + 1 : prev.losses;
      const total = newWins + newLosses;
      const newWinRate = total > 0 ? Math.round((newWins / total) * 100) : 0;
      return {
        balance: prev.balance + netChange,
        totalTrades: total,
        wins: newWins,
        losses: newLosses,
        winRate: newWinRate,
        netProfit: prev.netProfit + netChange
      };
    });
    const newHistoryItem: TradeHistoryItem = {
      id: Date.now().toString(),
      symbol,
      tradeType,
      isWin,
      amount,
      date: Date.now(),
    };
    setHistory(prev => [newHistoryItem, ...prev]);
  };

  const handleClearHistory = () => {
    if(confirm('آیا از پاک کردن تمام تاریخچه معاملات مطمئن هستید؟')) setHistory([]);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 font-sans pb-10 transition-colors duration-300">
      
      <StatsHeader 
        stats={stats} 
        onBalanceChange={handleBalanceChange} 
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <div className="p-4 md:p-8 flex items-center justify-center">
        <div className="w-full max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-4">
            
            {/* Left Column: Input Form */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm transition-all">
                    <div className="flex flex-col gap-4">
                      <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                        <Activity size={14} className="text-blue-500" />
                        انتخاب دارایی
                      </label>
                      <select
                        name="symbol"
                        value={input.symbol}
                        onChange={handleInputChange}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value={SymbolType.US30}>US30 (Dow Jones)</option>
                        <option value={SymbolType.XAUUSD}>XAUUSD (Gold)</option>
                        <option value={SymbolType.BTCUSD}>BTCUSD (Bitcoin)</option>
                      </select>
                      <div className="grid grid-cols-2 gap-3">
                        <button onClick={() => setShowChart(true)} className="flex items-center justify-center gap-2 text-xs font-bold bg-blue-500/10 hover:bg-blue-500 text-blue-600 hover:text-white py-2.5 rounded-xl border border-blue-500/20 transition-all">
                          <LineChart size={14} /> مشاهده چارت
                        </button>
                        <button onClick={() => window.location.href = 'metatrader5://'} className="flex items-center justify-center gap-2 text-xs font-bold bg-indigo-500/10 hover:bg-indigo-600 text-indigo-600 hover:text-white py-2.5 rounded-xl border border-indigo-500/20 transition-all">
                          <Terminal size={14} /> اجرای MT5
                        </button>
                      </div>
                    </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                <div className="grid grid-cols-2 gap-4 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl">
                  <button onClick={() => handleTypeSelect(TradeType.BUY)} className={`flex items-center justify-center gap-2 py-3 rounded-xl font-black transition-all ${input.tradeType === TradeType.BUY ? 'bg-green-600 text-white shadow-lg' : 'text-slate-500'}`}>
                    <ArrowUpCircle size={20} /> خرید
                  </button>
                  <button onClick={() => handleTypeSelect(TradeType.SELL)} className={`flex items-center justify-center gap-2 py-3 rounded-xl font-black transition-all ${input.tradeType === TradeType.SELL ? 'bg-red-600 text-white shadow-lg' : 'text-slate-500'}`}>
                    <ArrowDownCircle size={20} /> فروش
                  </button>
                </div>
                <div className="space-y-4">
                  <InputField label="نقطه ورود" name="entryPrice" value={input.entryPrice} onChange={handleInputChange} icon={<BarChart2 size={16} />} />
                  <div className="grid grid-cols-2 gap-4">
                    <InputField label="حد ضرر (SL)" name="stopLoss" value={input.stopLoss} onChange={handleInputChange} icon={<Scale size={16} className="text-red-500" />} />
                    <InputField label="حد سود (TP)" name="takeProfit" value={input.takeProfit} onChange={handleInputChange} icon={<Scale size={16} className="text-green-500" />} />
                  </div>
                  <InputField label="حجم (Lots)" name="lotSize" value={input.lotSize} onChange={handleInputChange} step="0.01" icon={<DollarSign size={16} />} />
                </div>
              </div>
            </div>

            {/* Right Column: Console & History */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <ResultsPanel 
                results={results} 
                tradeType={input.tradeType} 
                onRecordTrade={handleRecordImmediateTrade}
                onOpenPosition={handleOpenPosition}
              />
              <OpenPositions positions={openPositions} onFinalize={handleFinalizeOpenPosition} onEdit={handleEditOpenPosition} onDelete={handleDeleteOpenPosition} />
              <TradeHistory history={history} onClearHistory={handleClearHistory} />
            </div>
          </div>
        </div>
      </div>

      {showChart && <TradingViewChart symbol={input.symbol} theme={theme} onClose={() => setShowChart(false)} />}
    </div>
  );
};

export default App;
