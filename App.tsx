import React, { useState, useEffect } from 'react';
import { SymbolType, TradeInput, TradeType, CalculationResult, AccountStats, TradeHistoryItem, OpenPosition } from './types';
import { calculateTrade } from './utils/calculations';
import { InputField } from './components/InputField';
import { ResultsPanel } from './components/ResultsPanel';
import { StatsHeader } from './components/StatsHeader';
import { TradeHistory } from './components/TradeHistory';
import { OpenPositions } from './components/OpenPositions';
import { ArrowUpCircle, ArrowDownCircle, DollarSign, Activity, Scale, BarChart2 } from 'lucide-react';

const App: React.FC = () => {
  // --- State Initialization with LocalStorage ---

  // 1. Theme State
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem('theme');
      return (saved === 'dark' || saved === 'light') ? saved : 'dark';
    } catch { return 'dark'; }
  });

  // 2. Global Account Stats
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
    } catch {
      return { balance: 10000, totalTrades: 0, wins: 0, losses: 0, winRate: 0, netProfit: 0 };
    }
  });

  // 3. Inputs
  const [input, setInput] = useState<TradeInput>(() => {
    try {
      const saved = localStorage.getItem('tradeInput');
      return saved ? JSON.parse(saved) : {
        symbol: SymbolType.US30,
        tradeType: TradeType.BUY,
        entryPrice: '',
        stopLoss: '',
        takeProfit: '',
        lotSize: 0.01,
      };
    } catch {
      return {
        symbol: SymbolType.US30,
        tradeType: TradeType.BUY,
        entryPrice: '',
        stopLoss: '',
        takeProfit: '',
        lotSize: 0.01,
      };
    }
  });

  // 4. Open Positions
  const [openPositions, setOpenPositions] = useState<OpenPosition[]>(() => {
    try {
      const saved = localStorage.getItem('openPositions');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  // 5. History
  const [history, setHistory] = useState<TradeHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('tradeHistory');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  // Calculated State (No need to persist, derived from input)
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

  // --- Effects for Persistence ---

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('accountStats', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem('tradeInput', JSON.stringify(input));
  }, [input]);

  useEffect(() => {
    localStorage.setItem('openPositions', JSON.stringify(openPositions));
  }, [openPositions]);

  useEffect(() => {
    localStorage.setItem('tradeHistory', JSON.stringify(history));
  }, [history]);

  // --- Logic ---

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // Recalculate whenever input OR balance changes
  useEffect(() => {
    const calc = calculateTrade(input, stats.balance);
    setResults(calc);
  }, [input, stats.balance]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setInput(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleTypeSelect = (type: TradeType) => {
    setInput(prev => ({ ...prev, tradeType: type }));
  };

  const handleBalanceChange = (newBalance: number) => {
    setStats(prev => ({ ...prev, balance: newBalance }));
  };

  // --- Logic for Immediate Record (Direct Win/Loss) ---
  const handleRecordImmediateTrade = (isWin: boolean) => {
    const pnlAmount = isWin ? results.rewardAmount : results.riskAmount;
    finalizeTradeStats(pnlAmount, isWin, input.symbol, input.tradeType);
  };

  // --- Logic for Open Positions (Temporary Save) ---
  const handleOpenPosition = () => {
    if (!results.isValid) return;
    
    const newPosition: OpenPosition = {
      id: Date.now().toString(),
      input: { ...input },
      calculations: { ...results },
      date: Date.now(),
    };

    setOpenPositions(prev => [newPosition, ...prev]);
  };

  const handleEditOpenPosition = (position: OpenPosition) => {
    // Load data back to input
    setInput(position.input);
    // Remove from open positions (it's back on the workbench)
    setOpenPositions(prev => prev.filter(p => p.id !== position.id));
  };

  const handleDeleteOpenPosition = (id: string) => {
    setOpenPositions(prev => prev.filter(p => p.id !== id));
  };

  const handleFinalizeOpenPosition = (id: string, isWin: boolean) => {
    const position = openPositions.find(p => p.id === id);
    if (!position) return;

    const pnlAmount = isWin ? position.calculations.rewardAmount : position.calculations.riskAmount;
    
    // Update Stats & History
    finalizeTradeStats(pnlAmount, isWin, position.input.symbol, position.input.tradeType);
    
    // Remove from Open Positions
    setOpenPositions(prev => prev.filter(p => p.id !== id));
  };

  // Shared Helper for updating Stats and History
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
      symbol: symbol,
      tradeType: tradeType,
      isWin: isWin,
      amount: amount,
      date: Date.now(),
    };
    
    setHistory(prev => [newHistoryItem, ...prev]);
  };

  const handleClearHistory = () => {
    if(confirm('آیا از پاک کردن تمام تاریخچه معاملات مطمئن هستید؟')) {
       setHistory([]);
       // Optionally reset stats partially or keep them, here only history is cleared but stats remain
       // If you want to reset stats too, uncomment below:
       /*
       setStats({
        balance: stats.balance, // keep balance
        totalTrades: 0,
        wins: 0,
        losses: 0,
        winRate: 0,
        netProfit: 0,
       });
       */
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 font-sans pb-10 transition-colors duration-300">
      
      {/* Top Sticky Stats Bar */}
      <StatsHeader 
        stats={stats} 
        onBalanceChange={handleBalanceChange} 
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <div className="p-4 md:p-8 flex items-center justify-center">
        <div className="w-full max-w-6xl">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-4">
            
            {/* Left Column: Form */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Symbol Card */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-lg transition-colors duration-300">
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-medium text-slate-600 dark:text-gray-400 flex items-center gap-2">
                        <Activity size={16} />
                        نماد معاملاتی
                      </label>
                      <select
                        name="symbol"
                        value={input.symbol}
                        onChange={handleInputChange}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                      >
                        <option value={SymbolType.US30}>US30 (Dow Jones)</option>
                        <option value={SymbolType.XAUUSD}>XAUUSD (Gold)</option>
                        <option value={SymbolType.BTCUSD}>BTCUSD (Bitcoin)</option>
                      </select>
                    </div>
              </div>

              {/* Trade Details Card */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-lg space-y-6 transition-colors duration-300">
                
                {/* Buy/Sell Toggles */}
                <div className="grid grid-cols-2 gap-4 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                  <button
                    onClick={() => handleTypeSelect(TradeType.BUY)}
                    className={`flex items-center justify-center gap-2 py-3 rounded-lg font-bold transition-all ${
                      input.tradeType === TradeType.BUY
                        ? 'bg-green-600 text-white shadow-lg shadow-green-900/50'
                        : 'text-slate-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <ArrowUpCircle size={20} />
                    خرید (Long)
                  </button>
                  <button
                    onClick={() => handleTypeSelect(TradeType.SELL)}
                    className={`flex items-center justify-center gap-2 py-3 rounded-lg font-bold transition-all ${
                      input.tradeType === TradeType.SELL
                        ? 'bg-red-600 text-white shadow-lg shadow-red-900/50'
                        : 'text-slate-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <ArrowDownCircle size={20} />
                    فروش (Short)
                  </button>
                </div>

                {/* Price Inputs */}
                <div className="space-y-4">
                  <InputField
                    label="نقطه ورود (Entry Price)"
                    name="entryPrice"
                    value={input.entryPrice}
                    onChange={handleInputChange}
                    placeholder="مثلا 2030.50"
                    icon={<BarChart2 size={16} />}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <div className="relative">
                        <InputField
                          label="حد ضرر (Stop Loss)"
                          name="stopLoss"
                          value={input.stopLoss}
                          onChange={handleInputChange}
                          icon={<Scale size={16} className="text-red-500" />}
                        />
                    </div>
                    <div className="relative">
                        <InputField
                          label="حد سود (Take Profit)"
                          name="takeProfit"
                          value={input.takeProfit}
                          onChange={handleInputChange}
                          icon={<Scale size={16} className="text-green-500" />}
                        />
                    </div>
                  </div>

                  <InputField
                    label="حجم معامله (Lot Size)"
                    name="lotSize"
                    value={input.lotSize}
                    onChange={handleInputChange}
                    step="0.01"
                    icon={<DollarSign size={16} />}
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Results, Open Positions & History */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              
              {/* Calculation Results */}
              <ResultsPanel 
                results={results} 
                tradeType={input.tradeType} 
                onRecordTrade={handleRecordImmediateTrade}
                onOpenPosition={handleOpenPosition}
              />

              {/* Active Open Positions */}
              <OpenPositions 
                positions={openPositions} 
                onFinalize={handleFinalizeOpenPosition}
                onEdit={handleEditOpenPosition}
                onDelete={handleDeleteOpenPosition}
              />
              
              {/* History Section */}
              <TradeHistory history={history} onClearHistory={handleClearHistory} />
            </div>

          </div>
          
          {/* Footer */}
          <div className="mt-12 text-center text-slate-500 dark:text-slate-600 text-xs transition-colors">
            <p>این ابزار صرفاً جهت محاسبات ریاضی است و پیشنهادی برای خرید یا فروش نیست.</p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default App;