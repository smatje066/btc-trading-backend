import TelegramBot from 'node-telegram-bot-api';
import { AnalysisResult } from './technical-analysis';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

let bot: TelegramBot | null = null;

if (BOT_TOKEN) {
  bot = new TelegramBot(BOT_TOKEN, { polling: false });
}

export async function sendTradeAlert(analysis: AnalysisResult): Promise<boolean> {
  if (!bot || !CHAT_ID) {
    console.error('Telegram bot not configured');
    return false;
  }
  
  const { signal, currentPrice, rsi, trend } = analysis;
  
  if (signal.type === 'NEUTRAL') {
    return false; // Don't send neutral signals
  }
  
  const emoji = signal.type === 'LONG' ? '🟢' : '🔴';
  const direction = signal.type === 'LONG' ? 'LONG' : 'SHORT';
  
  const message = `
${emoji} <b>BTC Trading Signal: ${direction}</b>

<b>Current Price:</b> $${currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
<b>Trend:</b> ${trend}
<b>RSI:</b> ${rsi.toFixed(1)}

📊 <b>Trade Setup:</b>
<b>Entry:</b> $${signal.entryPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
<b>Stop Loss:</b> $${signal.stopLoss.toLocaleString('en-US', { minimumFractionDigits: 2 })} (${signal.potentialLossPercent.toFixed(2)}%)
<b>Take Profit:</b> $${signal.takeProfit.toLocaleString('en-US', { minimumFractionDigits: 2 })} (${signal.potentialProfitPercent.toFixed(2)}%)
<b>Risk:Reward:</b> 1:${signal.riskRewardRatio}
<b>Confidence:</b> ${signal.confidence.toFixed(0)}%

📝 <b>Analysis:</b>
${signal.reason}

⚠️ <i>This is technical analysis only, not financial advice. Trade at your own risk.</i>
  `.trim();
  
  try {
    await bot.sendMessage(CHAT_ID, message, { parse_mode: 'HTML' });
    console.log('Telegram alert sent successfully');
    return true;
  } catch (error) {
    console.error('Failed to send Telegram message:', error);
    return false;
  }
}

export async function testNotification(): Promise<boolean> {
  if (!bot || !CHAT_ID) {
    console.error('Telegram bot not configured');
    return false;
  }
  
  try {
    await bot.sendMessage(
      CHAT_ID,
      '✅ <b>BTC Trading Bot Test</b>\n\nYour Bitcoin trading analysis bot is now active!\n\nYou will receive trade alerts every 30 minutes when interesting opportunities are detected.',
      { parse_mode: 'HTML' }
    );
    return true;
  } catch (error) {
    console.error('Failed to send test message:', error);
    return false;
  }
}
