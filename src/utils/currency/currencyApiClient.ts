const backendUrl = (((import.meta as any).env?.VITE_BACKEND_URL as string | undefined) || '').replace(/\/$/, '');

function endpoint(path: string) {
  return backendUrl ? `${backendUrl}${path}` : path;
}

export function hasCurrencyBackend() {
  return Boolean(backendUrl);
}

export async function getCurrencyRates(base = 'USD') {
  const res = await fetch(endpoint(`/api/currency/rates?base=${encodeURIComponent(base)}`));
  const data = await res.json();
  if (!res.ok) throw data;
  return data as { configured: boolean; base: string; rates: Record<string, number>; lastUpdatedAt?: string; message?: string };
}

export async function convertCurrencyApi(from: string, to: string, amount: number) {
  const params = new URLSearchParams({ from, to, amount: String(amount) });
  const res = await fetch(endpoint(`/api/currency/convert?${params.toString()}`));
  const data = await res.json();
  if (!res.ok) throw data;
  return data as { configured: boolean; from: string; to: string; amount: number; convertedAmount?: number; rate?: number; message?: string; lastUpdatedAt?: string };
}
