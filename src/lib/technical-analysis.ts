import { KlineData } from './binance';

export interface SupportResistance {
  support: number[];
  resistance: number[];
  currentPrice: number;
  nearestSupport: number | null;
  nearestResistance: number | null;
}

export interface TradeSignal {
  type: 'LONG' | 'SHORT' | 'NEUTRAL';
  confidence: number;
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  riskRewardRatio: number;
  potentialProfitPercent: number;
  potentialLossPercent: number;
  reason: string;
}

export interface AnalysisResult {
  currentPrice: number;
  supportResistance: SupportResistance;
  movingAverages: {
    sma20: number;
    sma50: number;
    ema12: number;
    ema26: number;
  };
  rsi: number;
  signal: TradeSignal;
  trend: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  timestamp: string;
}

function calculateSMA(data: number[], period: number): number {
  if (data.length < period) return 0;
  const sum = data.slice(-period).reduce((a, b) => a + b, 0);
  return sum / period;
}

function calculateEMA(data: number[], period: number): number {
  if (data.length < period) return 0;
  const multiplier = 2 / (period + 1);
  let ema = calculateSMA(data.slice(0, period), period);
  
  for (let i = period; i < data.length; i++) {
    ema = (data[i] - ema) * multiplier + ema;
  }
  
  return ema;
}

function calculateRSI(closes: number[], period: number = 14): number {
  if (closes.length < period + 1) return 50;
  
  let gains = 0;
  let losses = 0;
  
  for (let i = 1; i <= period; i++) {
    const change = closes[closes.length - i] - closes[closes.length - i - 1];
    if (change > 0) gains += change;
    else losses -= change;
  }
  
  const avgGain = gains / period;
  const avgLoss = losses / period;
  
  if (avgLoss === 0) return 100;
  
  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
}

function findSupportResistance(
  klines: KlineData[],
  currentPrice: number,
  tolerance: number = 0.02
): SupportResistance {
  const support: number[] = [];
  const resistance: number[] = [];
  const lows = klines.map(k => parseFloat(k.low));
  const highs = klines.map(k => parseFloat(k.high));
  
  // Simple support/resistance detection (local minima/maxima)
  for (let i = 5; i < klines.length - 5; i++) {
    const prevLow = Math.min(...lows.slice(i - 5, i));
    const currLow = lows[i];
    const nextLow = Math.min(...lows.slice(i + 1, i + 6));
    
    if (currLow < prevLow && currLow < nextLow) {
      support.push(currLow);
    }
    
    const prevHigh = Math.max(...highs.slice(i - 5, i));
    const currHigh = highs[i];
    const nextHigh = Math.max(...highs.slice(i + 1, i + 6));
    
    if (currHigh > prevHigh && currHigh > nextHigh) {
      resistance.push(currHigh);
    }
  }
  
  // Sort and limit
  const sortedSupport = support
    .filter((v, i, a) => a.indexOf(v) === i)
    .sort((a, b) => b - a)
    .slice(0, 3);
  
  const sortedResistance = resistance
    .filter((v, i, a) => a.indexOf(v) === i)
    .sort((a, b) => a - b)
    .slice(0, 3);
  
  const nearestSupport = sortedSupport.find(s => s < currentPrice) || null;
  const nearestResistance = sortedResistance.find(r => r > currentPrice) || null;
  
  return {
    support: sortedSupport,
    resistance: sortedResistance,
    currentPrice,
    nearestSupport,
    nearestResistance,
  };
}

export function analyzeMarket(
  klines: KlineData[],
  userSettings: {
    tradeType: 'LONG' | 'SHORT' | 'BOTH';
    riskRewardRatio: number;
  } = { tradeType: 'BOTH', riskRewardRatio: 3 }
): AnalysisResult {
  const closes = klines.map(k => parseFloat(k.close));
  const currentPrice = closes[closes.length - 1];
  
  // Calculate indicators
  const sma20 = calculateSMA(closes, 20);
  const sma50 = calculateSMA(closes, 50);
  const ema12 = calculateEMA(closes, 12);
  const ema26 = calculateEMA(closes, 26);
  const rsi = calculateRSI(closes);
  
  // Find support/resistance
  const sr = findSupportResistance(klines, currentPrice);
  
  // Determine trend
  let trend: 'BULLISH' | 'BEARISH' | 'NEUTRAL' = 'NEUTRAL';
  if (ema12 > ema26 && currentPrice > ema12) trend = 'BULLISH';
  else if (ema12 < ema26 && currentPrice < ema12) trend = 'BEARISH';
  
  // Generate signal
  let signal: TradeSignal = {
    type: 'NEUTRAL',
    confidence: 0,
    entryPrice: currentPrice,
    stopLoss: 0,
    takeProfit: 0,
    riskRewardRatio: userSettings.riskRewardRatio,
    potentialProfitPercent: 0,
    potentialLossPercent: 0,
    reason: 'No clear trading opportunity',
  };
  
  // LONG conditions
  if (userSettings.tradeType !== 'SHORT' && trend === 'BULLISH' && sr.nearestSupport) {
    const distanceToSupport = (currentPrice - sr.nearestSupport) / currentPrice;
    if (distanceToSupport < 0.03 && rsi > 35 && rsi < 60) {
      const stopLoss = sr.nearestSupport * 0.995;
      const risk = currentPrice - stopLoss;
      const takeProfit = currentPrice + risk * userSettings.riskRewardRatio;
      
      signal = {
        type: 'LONG',
        confidence: Math.min(85, 60 + (55 - rsi) / 2),
        entryPrice: currentPrice,
        stopLoss,
        takeProfit,
        riskRewardRatio: userSettings.riskRewardRatio,
        potentialProfitPercent: ((takeProfit - currentPrice) / currentPrice) * 100,
        potentialLossPercent: ((currentPrice - stopLoss) / currentPrice) * 100,
        reason: `Bullish trend near support level. RSI: ${rsi.toFixed(1)}. Potential reversal from support zone.`,
      };
    }
  }
  
  // SHORT conditions
  if (userSettings.tradeType !== 'LONG' && trend === 'BEARISH' && sr.nearestResistance) {
    const distanceToResistance = (sr.nearestResistance - currentPrice) / currentPrice;
    if (distanceToResistance < 0.03 && rsi > 45 && rsi < 70) {
      const stopLoss = sr.nearestResistance * 1.005;
      const risk = stopLoss - currentPrice;
      const takeProfit = currentPrice - risk * userSettings.riskRewardRatio;
      
      signal = {
        type: 'SHORT',
        confidence: Math.min(85, 60 + (rsi - 55) / 2),
        entryPrice: currentPrice,
        stopLoss,
        takeProfit,
        riskRewardRatio: userSettings.riskRewardRatio,
        potentialProfitPercent: ((currentPrice - takeProfit) / currentPrice) * 100,
        potentialLossPercent: ((stopLoss - currentPrice) / currentPrice) * 100,
        reason: `Bearish trend near resistance level. RSI: ${rsi.toFixed(1)}. Potential reversal from resistance zone.`,
      };
    }
  }
  
  return {
    currentPrice,
    supportResistance: sr,
    movingAverages: { sma20, sma50, ema12, ema26 },
    rsi,
    signal,
    trend,
    timestamp: new Date().toISOString(),
  };
}
