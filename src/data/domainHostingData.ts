import { globalCurrencies, getCurrencyByCode } from './currencies';
import { parseStoredNumber } from '../utils/currency/localizedMoney';

export const domainExtensions = ['.com', '.in', '.net', '.org', '.io', '.ai', '.co', '.store', '.tools', '.dev', '.app'];

export const dnsRecordTypes = ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS', 'SOA', 'CAA', 'all'];

export const hostingTypes = ['shared hosting', 'VPS', 'cloud hosting', 'dedicated server', 'managed WordPress', 'serverless'];

export const domainHostingCurrencies = globalCurrencies.filter(currency => currency.enabled);

export const apiRequiredNotice =
  'This tool requires backend/API integration for live results. The frontend, validation, and result UI are ready. Connect a real API/server endpoint to enable live lookup.';

export const browserLookupNotice =
  'Browser-only JavaScript cannot reliably perform WHOIS, DNS, SSL certificate, port, uptime, or server header checks for all domains due to CORS and network restrictions. Use a backend/API endpoint for accurate live results.';

export const migrationChecklistTasks = [
  'Create full website file and database backup',
  'Export current DNS records and nameserver settings',
  'Copy files, uploads, and database to the new environment',
  'Configure environment variables and app secrets',
  'Install or renew SSL certificate',
  'Prepare 301 redirects and canonical URLs',
  'Verify email routing, MX, SPF, DKIM, and DMARC records',
  'Check analytics, pixels, search console, and sitemap',
  'Test forms, checkout, login, uploads, and critical pages',
  'Lower DNS TTL before launch if possible',
  'Switch DNS and monitor propagation',
  'Check crawl errors, broken links, speed, and uptime after launch',
];

export const wordpressMigrationTasks = [
  'Create full WordPress file and database backup',
  'Export database and wp-content folder',
  'Confirm plugin and theme compatibility',
  'Move uploads, themes, plugins, and custom code',
  'Update wp-config.php and database credentials',
  'Run safe search-replace for domain/URL changes',
  'Flush and verify permalinks',
  'Install SSL and force HTTPS if needed',
  'Clear caching, CDN, and optimization plugin cache',
  'Verify WooCommerce orders, payment webhooks, and emails if used',
  'Check redirects, SEO metadata, sitemap, and robots.txt',
  'Test admin, forms, login, checkout, and mobile layout',
];

export const launchChecklistTasks = [
  'Register domain and confirm renewal ownership',
  'Choose hosting and configure production environment',
  'Point DNS records and verify nameservers',
  'Install SSL and confirm HTTPS redirects',
  'Configure business email and authentication records',
  'Add SEO title, meta description, sitemap, and robots.txt',
  'Connect analytics, pixels, and search console',
  'Test performance, caching, images, and CDN',
  'Set security headers, firewall, and spam protection',
  'Configure automated backups and restore plan',
  'Test forms, payments, login, and notifications',
  'Check mobile responsiveness and accessibility basics',
  'Publish legal pages such as privacy, terms, refund, or cookies',
  'Run final QA and monitor after launch',
];

export function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function safeWriteStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function toNumber(value: string | number | undefined, fallback = 0) {
  return parseStoredNumber(value, fallback);
}

export function moneySymbol(currency = 'USD') {
  const code = getCurrencyByCode(currency).code;
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: code }).formatToParts(0).find(part => part.type === 'currency')?.value || code;
  } catch {
    return code;
  }
}

export function splitList(input = '') {
  return input.split(/\n|,/).map(item => item.trim()).filter(Boolean);
}

export function slugify(input: string) {
  return input.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function isValidDomain(input = '') {
  return /^(?!-)([a-z0-9-]{1,63}\.)+[a-z]{2,}$/i.test(input.trim());
}

export function isValidIPv4(input = '') {
  return /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/.test(input.trim());
}


