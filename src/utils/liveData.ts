import { apiGet } from './api';

export type CryptoPrice = {
  symbol: string;
  name: string;
  price: number;
  change: number;
};

export async function fetchCryptoPrices() {
  return apiGet<{ prices: CryptoPrice[]; provider: string }>('/api/live/crypto-prices');
}

export async function fetchYouTubeVideoTags(urlOrId: string) {
  const query = encodeURIComponent(urlOrId);
  return apiGet<{
    videoId: string;
    title: string;
    channelTitle: string;
    tags: string[];
    publishedAt: string;
    statistics: Record<string, string>;
  }>(`/api/live/youtube-tags?url=${query}`);
}
