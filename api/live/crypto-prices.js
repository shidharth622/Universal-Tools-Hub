import { json, rateLimit } from '../stripe/_utils.js';

const fallback = [
  { symbol: 'BTC', name: 'Bitcoin', price: 67500, change: 2.4 },
  { symbol: 'ETH', name: 'Ethereum', price: 3200, change: -1.2 },
  { symbol: 'BNB', name: 'BNB', price: 380, change: 0.8 },
  { symbol: 'SOL', name: 'Solana', price: 145, change: 5.3 },
  { symbol: 'XRP', name: 'XRP', price: 0.58, change: -0.4 },
  { symbol: 'DOGE', name: 'Dogecoin', price: 0.12, change: 3.1 },
  { symbol: 'ADA', name: 'Cardano', price: 0.45, change: -2.1 },
  { symbol: 'MATIC', name: 'Polygon', price: 0.85, change: 1.5 },
];

export default async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'crypto-prices', 60, 60_000)) return;

  const ids = 'bitcoin,ethereum,binancecoin,solana,ripple,dogecoin,cardano,matic-network,chainlink,polkadot';
  const baseUrl = process.env.CRYPTO_API_BASE_URL || 'https://api.coingecko.com/api/v3';
  try {
    const response = await fetch(`${baseUrl}/coins/markets?vs_currency=usd&ids=${ids}&price_change_percentage=24h`, {
      headers: process.env.COINGECKO_API_KEY ? { 'x-cg-demo-api-key': process.env.COINGECKO_API_KEY } : undefined,
    });
    const data = await response.json();
    if (!response.ok || !Array.isArray(data)) return json(res, 200, { prices: fallback, provider: 'fallback' });
    return json(res, 200, {
      provider: 'coingecko',
      prices: data.map(item => ({
        symbol: String(item.symbol || '').toUpperCase(),
        name: item.name,
        price: Number(item.current_price || 0),
        change: Number(item.price_change_percentage_24h || 0),
      })),
    });
  } catch {
    return json(res, 200, { prices: fallback, provider: 'fallback' });
  }
}
