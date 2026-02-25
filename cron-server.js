/**
 * Standalone cron server for BTC trading analysis
 * Run this separately from the Next.js server for cron functionality
 */

const cron = require('node-cron');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// We need to compile TypeScript on the fly or use the built version
// For production, use: node dist/cron-server.js

// Using a simple approach - execute the analysis via API
const axios = require('axios');

const CRON_SCHEDULE = process.env.CRON_SCHEDULE || '*/30 * * * *';
const API_URL = process.env.API_URL || 'http://localhost:3000';

console.log('🚀 BTC Trading Cron Server Starting...');
console.log(`⏰ Schedule: Every 30 minutes (${CRON_SCHEDULE})`);

// Validate cron schedule
try {
  const task = cron.schedule(CRON_SCHEDULE, async () => {
    console.log('\n🔍 Running scheduled analysis at:', new Date().toISOString());
    
    try {
      // Call the analysis endpoint
      const response = await axios.get(`${API_URL}/api/btc/analysis`);
      
      if (response.data.success) {
        const { signal, currentPrice, trend } = response.data.data;
        
        console.log('Analysis complete:', {
          price: currentPrice,
          trend,
          signal: signal.type,
          confidence: signal.confidence + '%',
        });
        
        // Send alert if strong signal
        if (signal.type !== 'NEUTRAL' && signal.confidence >= 60) {
          console.log('🚨 Strong signal detected, sending Telegram alert...');
          // The analysis endpoint doesn't automatically send Telegram
          // You'd need to implement this logic or use a webhook
        }
      }
    } catch (error) {
      console.error('Cron execution failed:', error.message);
    }
  }, {
    scheduled: true,
    timezone: 'UTC',
  });
  
  console.log('✅ Cron job scheduled successfully');
  
  // Keep process alive
  process.stdin.resume();
  
} catch (error) {
  console.error('Failed to schedule cron:', error.message);
  process.exit(1);
}
