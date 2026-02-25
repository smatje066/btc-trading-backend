import axios from 'axios';

const BINANCE_BASE_URL = process.env.BINANCE_BASE_URL || 'https://api.binance.com';

export interface KlineData {
  openTime: number;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
  closeTime: number;
  quoteAssetVolume: string;
  numberOfTrades: number;
  takerBuyBaseAssetVolume: string;
  takerBuyQuoteAssetVolume: string;
}

export async function getBTCPrice(): Promise<number> {
  try {
    const response = await axios.get(`${BINANCE_BASE_URL}/api/v3/ticker/price`, {
      params: { symbol: 'BTCUSDT' },
    });
    return parseFloat(response.data.price);
  } catch (error) {
    console.error('Error fetching BTC price:', error);
    throw new Error('Failed to fetch BTC price');
  }
}

export async function getKlines(
  interval: string = '1h',
  limit: number = 100
): Promise<KlineData[]> {
  try {
    const response = await axios.get(`${BINANCE_BASE_URL}/api/v3/klines`, {
      params: {
        symbol: 'BTCUSDT',
        interval,
        limit,
      },
    });

    return response.data.map((kline: any[]) => ({
      openTime: kline[0],
      open: kline[1],
      high: kline[2],
      low: kline[3],
      close: kline[4],
      volume: kline[5],
      closeTime: kline[6],
      quoteAssetVolume: kline[7],
      numberOfTrades: kline[8],
      takerBuyBaseAssetVolume: kline[9],
      takerBuyQuoteAssetVolume: kline[10],
    }));
  } catch (error) {
    console.error('Error fetching klines:', error);
    throw new Error('Failed to fetch klines');
  }
}
