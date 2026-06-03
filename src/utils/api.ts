import { getIdToken } from 'firebase/auth';
import { auth } from '../lib/firebase';

export function getApiBaseUrl() {
  const envBase = ((import.meta as any).env?.VITE_API_BASE_URL as string | undefined)
    || ((import.meta as any).env?.VITE_BACKEND_URL as string | undefined);
  if (envBase && envBase.trim()) return envBase.replace(/\/$/, '');
  return '';
}

async function authHeaders() {
  const headers: Record<string, string> = {};
  const user = auth?.currentUser;
  if (user) {
    try {
      headers.Authorization = `Bearer ${await getIdToken(user)}`;
    } catch {
      // Public API routes continue without a token; protected backends can reject.
    }
  }
  return headers;
}

export async function apiGet<T>(path: string) {
  const base = getApiBaseUrl();
  const url = base ? `${base}${path}` : path;
  const res = await fetch(url, { method: 'GET', headers: await authHeaders() });
  const data = (await res.json()) as T;
  if (!res.ok) throw data;
  return data;
}

export async function apiPost<T>(path: string, body: any) {
  const base = getApiBaseUrl();
  const url = base ? `${base}${path}` : path;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
    body: JSON.stringify(body ?? {}),
  });
  const data = (await res.json()) as T;
  if (!res.ok) throw data;
  return data;
}
