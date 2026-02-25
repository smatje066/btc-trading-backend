import { getKlines } from '../src/lib/binance';
import { analyzeMarket } from '../src/lib/technical-analysis';
import { sendTradeAlert } from '../src/lib/telegram';
import { getSettings } from '../src/lib/settings';

async function runAnalysis() {
  console.log('🔍 Running BTC analysis at', new Date().toISOString());
  
  try {
    const settings = getSettings();
    
    if (!settings.notificationsEnabled) {
      console.log('Notifications disabled, skipping...');
      return;
    }
    
    const klines = await getKlines('4h', 100);
    const analysis = analyzeMarket(klines, settings);
    
    console.log('Analysis result:', {
      price: analysis.currentPrice,
      trend: analysis.trend,
      rsi: analysis.rsi.toFixed(1),
      signal: analysis.signal.type,
      confidence: analysis.signal.confidence.toFixed(0) + '%',
    });
    
    // Send alert if there's a trade signal
    if (analysis.signal.type !== 'NEUTRAL' && analysis.signal.confidence >= 60) {
      await sendTradeAlert(analysis);
    } else {
      console.log('No strong trade signal detected');
    }
  } catch (error) {
    console.error('Cron job failed:', error);
  }
}

// Run immediately if called directly
if (require.main === module) {
  runAnalysis().then(() => process.exit(0));
}

export { runAnalysis };
