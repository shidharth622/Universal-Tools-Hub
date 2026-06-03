import { handleOptions, json } from './_utils.js';

const currencies = [
  'USD', 'EUR', 'GBP', 'INR', 'AED', 'SAR', 'CAD', 'AUD', 'SGD', 'JPY', 'CNY', 'CHF', 'NZD', 'ZAR',
  'BRL', 'MXN', 'KRW', 'IDR', 'THB', 'MYR', 'PHP', 'HKD', 'SEK', 'NOK', 'DKK', 'PLN', 'CZK',
  'HUF', 'TRY', 'ILS', 'EGP', 'NGN', 'KES', 'GHS', 'ARS', 'CLP', 'COP', 'PEN', 'VND', 'TWD',
  'QAR', 'KWD', 'BHD', 'OMR', 'JOD', 'MAD', 'RON', 'UAH', 'ISK',
];

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  return json(res, 200, { currencies, defaultCurrency: process.env.PAYMENT_DEFAULT_CURRENCY || 'USD' });
}
