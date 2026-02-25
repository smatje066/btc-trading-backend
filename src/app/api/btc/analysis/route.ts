import { NextResponse } from 'next/server';
import { getKlines } from '@/lib/binance';
import { analyzeMarket } from '@/lib/technical-analysis';
import { getSettings } from '@/lib/settings';

export async function GET() {
  try {
    // Get 4h candles for analysis (100 periods)
    const klines = await getKlines('4h', 100);
    const settings = getSettings();
    
    const analysis = analyzeMarket(klines, settings);
    
    return NextResponse.json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to analyze market' },
      { status: 500 }
    );
  }
}
