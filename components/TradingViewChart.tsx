import React, { useEffect, useRef } from 'react';
import { X, Maximize2 } from 'lucide-react';
import { SymbolType } from '../types';

interface TradingViewChartProps {
  symbol: SymbolType;
  onClose: () => void;
  theme: 'dark' | 'light';
}

export const TradingViewChart: React.FC<TradingViewChartProps> = ({ symbol, onClose, theme }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/tv.js';
    script.async = true;
    script.onload = () => {
      if (typeof window !== 'undefined' && (window as any).TradingView) {
        let tvSymbol = 'CAPITALCOM:US30';
        if (symbol === SymbolType.XAUUSD) tvSymbol = 'OANDA:XAUUSD';
        if (symbol === SymbolType.BTCUSD) tvSymbol = 'BINANCE:BTCUSDT';

        new (window as any).TradingView.widget({
          "autosize": true,
          "symbol": tvSymbol,
          "interval": "15",
          "timezone": "Etc/UTC",
          "theme": theme,
          "style": "1",
          "locale": "en",
          "toolbar_bg": theme === 'dark' ? "#0f172a" : "#f1f5f9",
          "enable_publishing": false,
          "allow_symbol_change": true,
          "container_id": "tradingview_chart_container"
        });
      }
    };
    document.head.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [symbol, theme]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 animate-fade-in">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="relative w-full h-full max-w-6xl bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 rounded-lg">
              <Maximize2 size={20} className="text-blue-500" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-white">نمای زنده بازار</h3>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest">{symbol} Real-time Chart</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Chart Container */}
        <div className="flex-grow w-full h-full relative bg-slate-50 dark:bg-slate-950">
          <div id="tradingview_chart_container" className="absolute inset-0 w-full h-full" />
        </div>
      </div>
    </div>
  );
};
