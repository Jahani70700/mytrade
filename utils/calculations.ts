import { CalculationResult, SymbolType, TradeInput, TradeType } from '../types';

export const calculateTrade = (input: TradeInput, currentBalance: number): CalculationResult => {
  const { symbol, tradeType } = input;
  
  // Parse inputs to ensure they are numbers for calculation
  const entryPrice = parseFloat(input.entryPrice.toString()) || 0;
  const stopLoss = parseFloat(input.stopLoss.toString()) || 0;
  const takeProfit = parseFloat(input.takeProfit.toString()) || 0;
  const lotSize = parseFloat(input.lotSize.toString()) || 0;
  const balance = currentBalance || 0;

  // Determine Point Multiplier based on prompt rules
  let multiplier = 1;
  if (symbol === SymbolType.XAUUSD) {
    multiplier = 100; // 1 Lot = $100 per 1.00 movement
  } else if (symbol === SymbolType.US30) {
    multiplier = 1; // 1 Lot = $1 per point
  } else if (symbol === SymbolType.BTCUSD) {
    multiplier = 1; // 1 Lot = $1 per 1.00 movement
  }

  // Calculate Distances (Price Difference)
  let slDiff = 0;
  let tpDiff = 0;

  // Calculate SL Distance only if inputs exist
  if (entryPrice > 0 && stopLoss > 0) {
    if (tradeType === TradeType.BUY) {
        slDiff = Math.max(0, entryPrice - stopLoss);
    } else {
        slDiff = Math.max(0, stopLoss - entryPrice);
    }
  }

  // Calculate TP Distance only if inputs exist
  if (entryPrice > 0 && takeProfit > 0) {
    if (tradeType === TradeType.BUY) {
        tpDiff = Math.max(0, takeProfit - entryPrice);
    } else {
        tpDiff = Math.max(0, entryPrice - takeProfit);
    }
  }

  // Calculate Monetary Risk/Reward
  const riskAmount = slDiff * multiplier * lotSize;
  const rewardAmount = tpDiff * multiplier * lotSize;

  // Calculate R/R Ratio
  const rrRatio = riskAmount > 0 ? rewardAmount / riskAmount : 0;

  // Calculate Risk Percentage
  const riskPercent = balance > 0 ? (riskAmount / balance) * 100 : 0;

  // Determine Risk Category
  let riskCategory: 'Low' | 'Medium' | 'High' = 'Low';
  if (riskPercent < 1) riskCategory = 'Low';
  else if (riskPercent >= 1 && riskPercent <= 2) riskCategory = 'Medium';
  else riskCategory = 'High';

  // Generate Warnings
  const warnings: string[] = [];
  
  if (entryPrice > 0 && stopLoss > 0) {
      if (riskPercent > 1) warnings.push('ریسک معامله بیشتر از ۱٪ بالانس است. (مدیریت سرمایه رعایت نشده)');
      if (riskPercent > 5) warnings.push('خطر کال مارجین! ریسک بسیار بالا است.');
      
      if (tradeType === TradeType.BUY && stopLoss >= entryPrice) warnings.push('در معامله خرید، استاپ باید کمتر از نقطه ورود باشد.');
      if (tradeType === TradeType.SELL && stopLoss <= entryPrice) warnings.push('در معامله فروش، استاپ باید بیشتر از نقطه ورود باشد.');
  }

  if (entryPrice > 0 && takeProfit > 0) {
      if (tradeType === TradeType.BUY && takeProfit <= entryPrice) warnings.push('در معامله خرید، تارگت باید بیشتر از نقطه ورود باشد.');
      if (tradeType === TradeType.SELL && takeProfit >= entryPrice) warnings.push('در معامله فروش، تارگت باید کمتر از نقطه ورود باشد.');
  }

  if (riskAmount > 0 && rewardAmount > 0) {
      if (rrRatio < 1) warnings.push('ریسک به ریوارد کمتر از ۱ است. این معامله اصلا توجیه ندارد.');
      else if (rrRatio < 1.5) warnings.push('ریسک به ریوارد کمتر از ۱.۵ است. معامله ضعیف محسوب می‌شود.');
  }

  // Verdict Logic
  let verdict: 'Excellent' | 'Good' | 'Weak' | 'Terrible' = 'Weak';
  
  // Only give a harsh verdict on R/R if both sides are calculated
  const isRRPossible = riskAmount > 0 && rewardAmount > 0;
  
  if (warnings.length > 0) {
      verdict = 'Terrible';
  } else if (isRRPossible) {
      if (rrRatio < 1) verdict = 'Terrible';
      else if (rrRatio >= 1 && rrRatio < 1.5) verdict = 'Weak';
      else if (rrRatio >= 2 && riskPercent <= 2) verdict = 'Excellent';
      else if (rrRatio >= 1.5) verdict = 'Good';
  } else {
      // If incomplete data but no warnings (e.g. just Entry entered), keep it neutral/weak
      verdict = 'Weak'; 
  }

  // Valid if we have at least Entry Price. 
  // This allows the UI to show partial results immediately.
  const isValid = entryPrice > 0;

  return {
    slDistance: parseFloat(slDiff.toFixed(2)),
    tpDistance: parseFloat(tpDiff.toFixed(2)),
    riskAmount: parseFloat(riskAmount.toFixed(2)),
    rewardAmount: parseFloat(rewardAmount.toFixed(2)),
    rrRatio: parseFloat(rrRatio.toFixed(2)),
    riskPercent: parseFloat(riskPercent.toFixed(2)),
    riskCategory,
    warnings,
    verdict,
    isValid,
  };
};