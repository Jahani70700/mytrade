export enum SymbolType {
  US30 = 'US30',
  XAUUSD = 'XAUUSD',
  BTCUSD = 'BTCUSD',
}

export enum TradeType {
  BUY = 'BUY',
  SELL = 'SELL',
}

export interface TradeInput {
  symbol: SymbolType;
  tradeType: TradeType;
  entryPrice: number | string;
  stopLoss: number | string;
  takeProfit: number | string;
  lotSize: number | string;
  // Balance removed from input, managed globally
}

export interface CalculationResult {
  slDistance: number;
  tpDistance: number;
  riskAmount: number;
  rewardAmount: number;
  rrRatio: number;
  riskPercent: number; // Will need balance passed separately
  riskCategory: 'Low' | 'Medium' | 'High';
  warnings: string[];
  verdict: 'Excellent' | 'Good' | 'Weak' | 'Terrible';
  isValid: boolean;
}

export interface TradeHistoryItem {
  id: string;
  symbol: SymbolType;
  tradeType: TradeType;
  isWin: boolean;
  amount: number;
  date: number;
}

export interface OpenPosition {
  id: string;
  input: TradeInput; // Store full input to allow editing
  calculations: CalculationResult;
  date: number;
}

export interface AccountStats {
  balance: number;
  totalTrades: number;
  wins: number;
  losses: number;
  winRate: number;
  netProfit: number;
}