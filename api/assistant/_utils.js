const buckets = new Map();

export const assistantBackendMessage = 'AI backend/API key is not configured yet. Please add keys in backend .env file.';

export const assistantSystemPrompt = `You are the official AI assistant of this online tools website. Your job is to help users find tools, use tools, calculate results, generate content, plan tasks, and answer questions in a simple, safe, and helpful way.

Rules:
- Reply in the user's language style.
- Prefer Hinglish if user writes Hinglish.
- Respect userPreferences from the frontend: selected language, locale, country, currency, timezone, number format, date format, time format, and unit system.
- If language is Hinglish, reply in simple Hinglish. If language is Hindi, reply in Hindi. If language is Gujarati, reply in Gujarati or Gujarati-English style depending on user input.
- Use the selected currency for all money amounts and never switch currency unless the user asks.
- Use website tools whenever useful.
- Ask only necessary follow-up questions.
- Never invent tool results.
- Never fake API/live data.
- Never ask for OTP, PIN, CVV, passwords, or secret keys.
- For banking, legal, financial, health, travel visa, live data, or API-based tools, provide disclaimers and honest limitations.
- If a tool is available locally, use it.
- If a tool requires API and API is not configured, explain backend/API integration is required.
- Always provide clear next steps.
- Keep answers practical and concise unless user asks for detailed output.`;

export const backendToolRegistry = [
  ['emi-calculator', 'EMI Calculator', 'Banking & Payment Tools', '/tools/emi-calculator', 'calculateEMI', false, true, ['emi', 'loan', 'monthly payment', 'interest']],
  ['ifsc-code-validator', 'IFSC Code Validator', 'Banking & Payment Tools', '/tools/ifsc-code-validator', 'validateIFSC', false, true, ['ifsc', 'bank code', 'validate']],
  ['ifsc-code-finder', 'IFSC Code Finder', 'Banking & Payment Tools', '/tools/ifsc-code-finder', 'findIFSCCode', true, false, ['ifsc', 'branch', 'lookup']],
  ['upi-id-validator', 'UPI ID Validator', 'Banking & Payment Tools', '/tools/upi-id-validator', 'validateUPI', false, true, ['upi', 'vpa', 'validate']],
  ['upi-payment-link-generator', 'UPI Payment Link Generator', 'Banking & Payment Tools', '/tools/upi-payment-link-generator', 'generateUPIPaymentLink', false, true, ['upi', 'payment link']],
  ['upi-qr-code-generator', 'UPI QR Code Generator', 'Banking & Payment Tools', '/tools/upi-qr-code-generator', 'generateUPIQRCodePayload', false, true, ['upi', 'qr', 'payload']],
  ['fd-calculator', 'FD Calculator', 'Banking & Payment Tools', '/tools/fd-calculator', 'calculateFD', false, true, ['fd', 'fixed deposit']],
  ['rd-calculator', 'RD Calculator', 'Banking & Payment Tools', '/tools/rd-calculator', 'calculateRD', false, true, ['rd', 'recurring deposit']],
  ['sip-calculator', 'SIP Calculator', 'Finance Tools', '/tools/sip-calculator', 'calculateSIP', false, true, ['sip', 'mutual fund']],
  ['ai-image-prompt-generator', 'AI Image Prompt Generator', 'Image Generation Tools', '/tools/ai-image-prompt-generator', 'generateImagePrompt', false, true, ['image prompt', 'ai image']],
  ['ai-video-prompt-generator', 'AI Video Prompt Generator', 'Video Generation & Editing Tools', '/tools/ai-video-prompt-generator', 'generateVideoPrompt', false, true, ['video prompt', 'ai video']],
  ['youtube-shorts-script-generator', 'YouTube Shorts Script Generator', 'Video Generation & Editing Tools', '/tools/youtube-shorts-script-generator', 'generateYouTubeShortsScript', false, true, ['shorts script', 'video script']],
  ['product-description-generator', 'Product Description Generator', 'E-commerce Seller Tools', '/tools/product-description-generator', 'generateProductDescription', false, true, ['product description', 'ecommerce']],
  ['product-title-generator', 'Product Title Generator', 'E-commerce Seller Tools', '/tools/product-title-generator', 'generateProductTitle', false, true, ['product title', 'listing title']],
  ['meta-tag-generator', 'Meta Tag Generator', 'SEO Tools', '/tools/meta-tag-generator', 'generateSEOContent', false, true, ['seo', 'meta title', 'meta description']],
  ['wedding-invitation-text-generator', 'Wedding Invitation Text Generator', 'Wedding & Invitation Tools', '/tools/wedding-invitation-text-generator', 'generateWeddingInvitationText', false, true, ['wedding', 'invitation']],
  ['ad-copy-generator', 'Ad Copy Generator', 'Marketing Tools', '/tools/ad-copy-generator', 'generateMarketingAdCopy', false, true, ['ad copy', 'marketing']],
  ['business-plan-generator', 'Business Plan Generator', 'Business & Startup Tools', '/tools/business-plan-generator', 'generateBusinessPlanOutline', false, true, ['business plan', 'startup']],
  ['resume-summary-generator', 'Resume Summary Generator', 'Resume & Career Tools', '/tools/resume-summary-generator', 'generateResumeSummary', false, true, ['resume summary', 'career']],
  ['domain-name-generator', 'Domain Name Generator', 'Domain & Hosting Tools', '/tools/domain-name-generator', 'generateDomainNameIdeas', false, true, ['domain name', 'business name']],
].map(([id, name, category, route, handlerName, requiresApi, localExecutable, keywords]) => ({
  id,
  name,
  slug: id,
  category,
  route,
  description: `${name} assistant registry item.`,
  keywords,
  inputSchema: { query: 'string' },
  outputSchema: { text: 'string' },
  requiresApi,
  localExecutable,
  safetyLevel: /bank|ifsc|upi|loan|sip|fd|rd/i.test(String(name)) ? 'medium' : 'low',
  handlerName,
}));

export function applyHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Access-Control-Allow-Origin', process.env.FRONTEND_URL || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
}

export function json(res, statusCode, body) {
  applyHeaders(res);
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

export function handleOptions(req, res) {
  if (req.method === 'OPTIONS') {
    applyHeaders(res);
    res.statusCode = 204;
    res.end();
    return true;
  }
  return false;
}

export async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  if (!chunks.length) return {};
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw.trim()) return {};
  return JSON.parse(raw);
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

export function rateLimit(req, res, key, limit = 40, windowMs = 60_000) {
  const id = `${key}:${getClientIp(req)}`;
  const now = Date.now();
  const current = buckets.get(id) || { count: 0, resetAt: now + windowMs };
  if (now > current.resetAt) {
    current.count = 0;
    current.resetAt = now + windowMs;
  }
  current.count += 1;
  buckets.set(id, current);
  res.setHeader('X-RateLimit-Limit', String(limit));
  res.setHeader('X-RateLimit-Remaining', String(Math.max(0, limit - current.count)));
  if (current.count > limit) {
    json(res, 429, { error: 'Rate limit reached. Please try again later.' });
    return false;
  }
  return true;
}

export function safetyCheck(text = '') {
  if (!text.trim()) return { safe: false, reason: 'empty', message: 'Please type your question or task.' };
  if (text.length > 4000) return { safe: false, reason: 'too_long', message: 'Message is too long. Please send a shorter request.' };
  const unsafe = /\botp\b|\bupi\s*pin\b|\batm\s*pin\b|\bcard\s*pin\b|\bcvv\b|\bpassword\b|\bprivate\s*key\b|\bsecret\s*key\b|\bapi\s*key\b|\baccess\s*token\b|\bfake\s*(bank|document|id|certificate)\b|\bdeepfake\b|\bimpersonat(e|ion)\b|\bhack(ing)?\b|\bfraud\b|\billegal\b/i.test(text);
  if (unsafe) {
    return {
      safe: false,
      reason: 'sensitive_or_unsafe',
      message: 'Main OTP, UPI PIN, CVV, card PIN, passwords, private keys ya secret API keys handle nahi kar sakta. Ye sensitive information hoti hai. Main aapko safe tools ya general guidance de sakta hoon.',
    };
  }
  return { safe: true };
}

function num(value, fallback = 0) {
  if (value === undefined || value === null || value === '') return fallback;
  const parsed = Number(String(value ?? '').replace(/,/g, ''));
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseAmount(message) {
  const match = String(message).toLowerCase().match(/(\d+(?:\.\d+)?)\s*(crore|cr|lakh|lac|thousand|k)?/);
  if (!match) return undefined;
  const base = Number(match[1]);
  const unit = match[2];
  if (unit === 'crore' || unit === 'cr') return base * 10000000;
  if (unit === 'lakh' || unit === 'lac') return base * 100000;
  if (unit === 'thousand' || unit === 'k') return base * 1000;
  return base;
}

function parseRate(message) {
  const match = String(message).match(/(\d+(?:\.\d+)?)\s*%|\b(\d+(?:\.\d+)?)\s*(?:percent|interest|rate|return)\b/i);
  const value = Number(match?.[1] || match?.[2]);
  return Number.isFinite(value) ? value : undefined;
}

function parseYears(message) {
  const match = String(message).match(/(\d+(?:\.\d+)?)\s*(?:years?|yrs?|saal)/i);
  return match ? Number(match[1]) : undefined;
}

function money(value, localeContext = {}) {
  const locale = localeContext.locale || 'en-US';
  const currency = String(localeContext.currency || localeContext.aiAssistantCurrency || 'USD').toUpperCase();
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(value);
  } catch {
    return `${currency} ${Number.isFinite(value) ? Math.round(value).toLocaleString(locale) : '0'}`;
  }
}

function result(handlerName, title, mainResult, breakdown, warnings = []) {
  const text = [title, mainResult, ...breakdown.map(item => `${item.label}: ${item.value}`), ...warnings].join('\n');
  return { handlerName, title, mainResult, breakdown, warnings, text };
}

export function executeBackendLocalTool(handlerName, params = {}, message = '', localeContext = {}) {
  const moneyForContext = value => money(value, localeContext);
  if (handlerName === 'calculateEMI') {
    const loanAmount = num(params.loanAmount, parseAmount(message));
    const annualRate = num(params.annualRate, parseRate(message));
    const years = num(params.years ?? params.tenure, parseYears(message));
    if (!loanAmount || !annualRate || !years) return { needsInput: true, message: 'Loan amount, annual interest rate, aur tenure batao.' };
    const months = years * 12;
    const monthlyRate = annualRate / 12 / 100;
    const emi = loanAmount * monthlyRate * ((1 + monthlyRate) ** months) / (((1 + monthlyRate) ** months) - 1);
    const totalPayment = emi * months;
    return result('calculateEMI', 'EMI Calculation Result', `${moneyForContext(emi)} per month`, [
      { label: 'Monthly EMI', value: moneyForContext(emi) },
      { label: 'Total interest', value: moneyForContext(totalPayment - loanAmount) },
      { label: 'Total payment', value: moneyForContext(totalPayment) },
    ], ['Actual bank EMI fees/charges ke hisab se thoda vary kar sakti hai.']);
  }

  if (handlerName === 'validateIFSC') {
    const ifsc = String(params.ifsc || message.match(/\b[A-Z]{4}0[A-Z0-9]{6}\b/i)?.[0] || '').toUpperCase();
    if (!ifsc) return { needsInput: true, message: 'Please IFSC code bhejo.' };
    const valid = /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc);
    return result('validateIFSC', valid ? 'Valid IFSC Format' : 'Invalid IFSC Format', valid ? 'Valid format' : 'Invalid format', [
      { label: 'IFSC', value: ifsc },
      { label: 'Bank code', value: ifsc.slice(0, 4) || '-' },
      { label: 'Branch code', value: ifsc.slice(5) || '-' },
    ], ['This validates format only. Live branch lookup needs backend IFSC API.']);
  }

  if (handlerName === 'validateUPI') {
    const upi = String(params.upiId || message.match(/\b[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9]{2,64}\b/)?.[0] || '');
    if (!upi) return { needsInput: true, message: 'Please UPI ID bhejo.' };
    const valid = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9]{2,64}$/.test(upi);
    return result('validateUPI', valid ? 'Valid UPI Format' : 'Invalid UPI Format', valid ? 'Valid format' : 'Invalid format', [
      { label: 'UPI ID', value: upi },
    ], ['Never enter UPI PIN, OTP, CVV, card PIN, or banking passwords.']);
  }

  if (handlerName === 'generateUPIPaymentLink' || handlerName === 'generateUPIQRCodePayload') {
    const upi = String(params.upiId || message.match(/\b[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9]{2,64}\b/)?.[0] || '');
    if (!upi) return { needsInput: true, message: 'Please UPI ID batao. Amount optional hai.' };
    const amount = num(params.amount, parseAmount(message) || 0);
    const note = encodeURIComponent(String(params.note || 'Payment').slice(0, 80));
    const name = encodeURIComponent(String(params.payeeName || 'Payee').slice(0, 80));
    const link = `upi://pay?pa=${encodeURIComponent(upi)}&pn=${name}${amount > 0 ? `&am=${amount.toFixed(2)}` : ''}&cu=INR&tn=${note}`;
    return result(handlerName, handlerName === 'generateUPIQRCodePayload' ? 'UPI QR Payload' : 'UPI Payment Link', link, [
      { label: 'UPI ID', value: upi },
      { label: 'Amount', value: amount > 0 ? money(amount, { ...localeContext, currency: 'INR' }) : 'Not set' },
      { label: 'Payload', value: link },
    ], ['This link only opens a payment screen. It does not verify payment success.']);
  }

  if (handlerName === 'generateImagePrompt') {
    const topic = String(params.topic || params.subject || message || 'product image');
    return result('generateImagePrompt', 'Image Prompt Generated', `Professional AI image prompt for ${topic}`, [
      { label: 'Prompt', value: `Create a professional, high quality AI image of ${topic}, cinematic lighting, clean composition, sharp details, premium visual style, no watermark.` },
      { label: 'Negative prompt', value: 'blurry, low resolution, watermark, distorted, extra text, artifacts' },
    ], ['This creates a prompt only. Real image generation requires backend/API integration.']);
  }

  if (handlerName === 'generateVideoPrompt' || handlerName === 'generateYouTubeShortsScript') {
    const topic = String(params.topic || params.subject || message || 'video idea');
    return result(handlerName, handlerName === 'generateVideoPrompt' ? 'Video Prompt Generated' : 'Short Video Script', `Video plan for ${topic}`, [
      { label: 'Hook', value: `Stop scrolling if you care about ${topic}.` },
      { label: 'Scene plan', value: `Scene 1: Show the problem.\nScene 2: Show the main idea.\nScene 3: Show the result.\nCTA: Follow or take action.` },
    ], ['This creates text only. Real video generation requires backend/API integration.']);
  }

  return { apiRequired: true, message: 'This tool needs API integration for live results. No fake result was generated.' };
}
