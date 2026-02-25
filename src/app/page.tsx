export default function Home() {
  return (
    <main style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>🚀 BTC Trading Analysis API</h1>
      <p>Backend is running. Check the API documentation below:</p>
      
      <h2>Available Endpoints:</h2>
      <ul>
        <li><code>GET /api/health</code> - Health check</li>
        <li><code>GET /api/btc/price</code> - Current BTC price</li>
        <li><code>GET /api/btc/analysis</code> - Technical analysis</li>
        <li><code>POST /api/settings</code> - Update user settings</li>
        <li><code>GET /api/settings</code> - Get user settings</li>
        <li><code>POST /api/telegram/test</code> - Test Telegram notification</li>
      </ul>
      
      <h2>Status:</h2>
      <p>✅ API is operational</p>
      <p>⏰ Cron job runs every 30 minutes</p>
    </main>
  );
}
