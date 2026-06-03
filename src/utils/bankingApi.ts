import { convertCurrencyApi, hasCurrencyBackend } from './currency/currencyApiClient';

export class MissingBankingApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MissingBankingApiError';
  }
}

export interface BankBranchDetails {
  ifsc?: string;
  IFSC?: string;
  bank?: string;
  bankName?: string;
  branch?: string;
  branchName?: string;
  micr?: string;
  MICR?: string;
  address?: string;
  city?: string;
  district?: string;
  state?: string;
  contact?: string;
  neft?: boolean;
  rtgs?: boolean;
  imps?: boolean;
  upi?: boolean;
  [key: string]: unknown;
}

export interface SwiftBicDetails {
  swift?: string;
  bic?: string;
  bank?: string;
  bankName?: string;
  branch?: string;
  country?: string;
  city?: string;
  [key: string]: unknown;
}

export interface BankHolidayDetails {
  name?: string;
  date?: string;
  day?: string;
  region?: string;
  type?: string;
  [key: string]: unknown;
}

function env(name: string) {
  return ((import.meta as any).env?.[name] as string | undefined)?.trim() || '';
}

function withParams(baseUrl: string, params: Record<string, string | number | undefined>) {
  if (!baseUrl) return '';
  const url = new URL(baseUrl, window.location.origin);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && String(value).trim()) url.searchParams.set(key, String(value).trim());
  });
  return url.toString();
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { method: 'GET', headers: { Accept: 'application/json' } });
  if (response.status === 429) throw new Error('Rate limit reached. Please try again later.');
  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  if (!response.ok) throw new Error((data as { message?: string })?.message || 'Banking API request failed.');
  return data as T;
}

export function hasIFSCFinderApi() {
  return Boolean(env('VITE_IFSC_API_URL'));
}

export function hasIFSCLookupApi() {
  return Boolean(env('VITE_IFSC_LOOKUP_API_URL'));
}

export function hasSwiftLookupApi() {
  return Boolean(env('VITE_SWIFT_LOOKUP_API_URL'));
}

export function hasBankHolidayApi() {
  return Boolean(env('VITE_BANK_HOLIDAY_API_URL'));
}

export function hasExchangeRateApi() {
  return hasCurrencyBackend();
}

export async function findIFSCCode(params: { bank: string; state: string; city: string; branch: string }) {
  const base = env('VITE_IFSC_API_URL');
  if (!base) throw new MissingBankingApiError('Live IFSC lookup requires trusted API integration.');
  return getJson<BankBranchDetails[]>(withParams(base, params));
}

export async function lookupIFSCDetails(ifsc: string) {
  const base = env('VITE_IFSC_LOOKUP_API_URL');
  if (!base) throw new MissingBankingApiError('Live bank branch details require trusted IFSC lookup API integration.');
  return getJson<BankBranchDetails>(withParams(base, { ifsc }));
}

export async function findBankBranches(params: { bank: string; state: string; city: string; branch?: string }) {
  const base = env('VITE_IFSC_API_URL');
  if (!base) throw new MissingBankingApiError('Bank branch search requires trusted branch API integration.');
  return getJson<BankBranchDetails[]>(withParams(base, params));
}

export async function findMICRCode(params: { ifsc?: string; bank?: string; state?: string; city?: string; branch?: string }) {
  const base = env('VITE_IFSC_LOOKUP_API_URL') || env('VITE_IFSC_API_URL');
  if (!base) throw new MissingBankingApiError('MICR lookup requires trusted IFSC/MICR data API integration.');
  return getJson<BankBranchDetails | BankBranchDetails[]>(withParams(base, params));
}

export async function findSwiftBic(params: { bank: string; country: string; city: string; branch?: string }) {
  const base = env('VITE_SWIFT_LOOKUP_API_URL');
  if (!base) throw new MissingBankingApiError('SWIFT/BIC lookup requires trusted API integration.');
  return getJson<SwiftBicDetails[]>(withParams(base, params));
}

export async function getBankHolidays(params: { country: string; region?: string; year: string | number }) {
  const base = env('VITE_BANK_HOLIDAY_API_URL');
  if (!base) throw new MissingBankingApiError('Bank holiday lookup requires a verified holiday API or dataset.');
  return getJson<BankHolidayDetails[]>(withParams(base, params));
}

export async function getLiveExchangeRate(params: { from: string; to: string }) {
  if (!hasCurrencyBackend()) throw new MissingBankingApiError('Live exchange rates require backend API integration. Manual mode works locally.');
  const data = await convertCurrencyApi(params.from, params.to, 1);
  if (!data.configured || !data.rate) throw new MissingBankingApiError(data.message || 'Live exchange rates are not configured yet.');
  return { rate: data.rate, conversion_rate: data.rate, result: data.convertedAmount };
}
