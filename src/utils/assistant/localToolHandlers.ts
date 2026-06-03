import {
  calculateCompoundInterest as bankingCompoundInterest,
  calculateEMI as bankingEMI,
  calculateFD as bankingFD,
  calculateRD as bankingRD,
  calculateSIP as bankingSIP,
  calculateSimpleInterest as bankingSimpleInterest,
  formatMoney,
  generateUpiPaymentLink,
  validateIFSC as bankingValidateIFSC,
  validateUPI as bankingValidateUPI,
} from '../bankingPayment';
import { getImageGenerationSpec } from '../imageGeneration';
import { buildResultForSpec } from '../imageGeneration';
import { buildVideoResult, getVideoGenerationSpec } from '../videoGeneration';
import { assistantSafetyWarning, assistantText, localizedResultLabel } from './languageDetector';
import type { AssistantToolResult, ToolExecutionRequest } from './types';

function asNumber(value: unknown, fallback = 0) {
  const parsed = typeof value === 'number' ? value : Number(String(value || '').replace(/,/g, '').trim());
  return Number.isFinite(parsed) ? parsed : fallback;
}

function asText(value: unknown, fallback = '') {
  return String(value || '').trim() || fallback;
}

function assistantCurrency(req: ToolExecutionRequest) {
  return String(req.localeContext?.currency || req.params.currency || 'USD').toUpperCase();
}

function assistantMoney(req: ToolExecutionRequest, value: number, currency?: string) {
  const selected = currency || assistantCurrency(req);
  if (req.localeContext?.formatCurrency) return req.localeContext.formatCurrency(value, selected, false);
  return formatMoney(value, selected);
}

function assistantNumber(req: ToolExecutionRequest, value: number, options?: Intl.NumberFormatOptions) {
  if (req.localeContext?.formatNumber) return req.localeContext.formatNumber(value, options);
  try {
    return new Intl.NumberFormat(req.localeContext?.locale || 'en-US', options).format(value);
  } catch {
    return String(value);
  }
}

function lang(req: ToolExecutionRequest) {
  return req.localeContext?.language || 'en';
}

function t(req: ToolExecutionRequest, key: string, variables?: Record<string, string | number>) {
  return assistantText(key, lang(req), variables);
}

function label(req: ToolExecutionRequest, value: string) {
  return localizedResultLabel(value, lang(req));
}

function missing(fields: string[], req: ToolExecutionRequest) {
  return fields.filter(field => {
    const value = req.params[field];
    return value === undefined || value === null || value === '';
  });
}

function result(req: ToolExecutionRequest, data: Partial<AssistantToolResult>): AssistantToolResult {
  const text = data.text || [
    data.title,
    data.summary,
    data.mainResult,
    ...(data.breakdown || []).map(item => `${item.label}: ${item.value}`),
    ...(data.warnings || []),
  ].filter(Boolean).join('\n');
  return {
    id: `tool-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    toolId: req.tool.id,
    toolName: req.tool.name,
    handlerName: req.tool.handlerName,
    route: req.tool.route,
    success: data.success ?? true,
    title: data.title || req.tool.name,
    summary: data.summary || 'Tool executed locally.',
    inputSummary: data.inputSummary || req.message,
    mainResult: data.mainResult || '',
    breakdown: data.breakdown || [],
    warnings: data.warnings || [],
    text,
    csv: data.csv,
    html: data.html,
    needsInput: data.needsInput,
    missingFields: data.missingFields,
    rawResult: data.rawResult,
    displayResult: data.displayResult,
    generatedAt: new Date().toISOString(),
    language: req.localeContext?.language,
    currency: assistantCurrency(req),
    locale: req.localeContext?.locale,
  };
}

function needsInput(req: ToolExecutionRequest, fields: string[], question: string) {
  return result(req, {
    success: false,
    needsInput: true,
    missingFields: fields,
    title: t(req, 'assistant.requiredDetails'),
    summary: question,
    mainResult: question,
    warnings: [t(req, 'assistant.requiredDetails')],
  });
}

export function calculateEMI(req: ToolExecutionRequest) {
  const missingFields = missing(['loanAmount', 'annualRate', 'tenure'], req);
  if (missingFields.length) return needsInput(req, missingFields, 'Loan amount, annual interest rate, aur tenure batao. Example: 5 lakh, 10%, 5 years.');
  const tenureType = (req.params.tenureType === 'months' ? 'months' : 'years') as 'months' | 'years';
  const calculated = bankingEMI(asNumber(req.params.loanAmount), asNumber(req.params.annualRate), asNumber(req.params.tenure), tenureType);
  return result(req, {
    title: lang(req) === 'hi' ? 'EMI गणना परिणाम' : lang(req) === 'gu' ? 'EMI ગણતરી પરિણામ' : 'EMI Calculation Result',
    summary: 'Local EMI calculator used.',
    inputSummary: `Loan ${assistantMoney(req, asNumber(req.params.loanAmount))}, rate ${req.params.annualRate}%, tenure ${req.params.tenure} ${tenureType}`,
    mainResult: `${assistantMoney(req, calculated.emi)} per month`,
    breakdown: [
      { label: label(req, 'Monthly EMI'), value: assistantMoney(req, calculated.emi) },
      { label: label(req, 'Total interest'), value: assistantMoney(req, calculated.totalInterest) },
      { label: label(req, 'Total payment'), value: assistantMoney(req, calculated.totalPayment) },
      { label: label(req, 'Tenure'), value: `${assistantNumber(req, calculated.months, { maximumFractionDigits: 0 })} months` },
    ],
    warnings: [lang(req) === 'en' ? 'Actual bank EMI may vary based on bank fees and charges.' : 'Actual bank EMI fees/charges ke hisab se thoda vary kar sakti hai.'],
    rawResult: {
      monthlyEMI: calculated.emi,
      totalInterest: calculated.totalInterest,
      totalPayment: calculated.totalPayment,
      months: calculated.months,
    },
    displayResult: {
      monthlyEMI: assistantMoney(req, calculated.emi),
      totalInterest: assistantMoney(req, calculated.totalInterest),
      totalPayment: assistantMoney(req, calculated.totalPayment),
    },
  });
}

export function validateIFSC(req: ToolExecutionRequest) {
  if (!req.params.ifsc) return needsInput(req, ['ifsc'], lang(req) === 'en' ? 'Please send an IFSC code, for example HDFC0001234.' : 'Please IFSC code bhejo, jaise HDFC0001234.');
  const validation = bankingValidateIFSC(String(req.params.ifsc));
  return result(req, {
    title: validation.valid ? 'Valid IFSC Format' : 'Invalid IFSC Format',
    summary: 'Format validation only. Branch existence verify nahi hota.',
    inputSummary: `IFSC: ${validation.normalized}`,
    mainResult: validation.valid ? 'Valid format' : 'Invalid format',
    breakdown: [
      { label: label(req, 'Normalized IFSC'), value: validation.normalized || '-' },
      { label: label(req, 'Bank code'), value: validation.bankCode || '-' },
      { label: label(req, 'Branch code'), value: validation.branchCode || '-' },
    ],
    warnings: [lang(req) === 'en' ? 'This validates format only. Live branch lookup needs backend IFSC API.' : 'Ye sirf format validate karta hai. Live branch lookup ke liye backend IFSC API chahiye.'],
  });
}

export function validateUPI(req: ToolExecutionRequest) {
  if (!req.params.upiId) return needsInput(req, ['upiId'], lang(req) === 'en' ? 'Please send a UPI ID, for example name@upi.' : 'Please UPI ID bhejo, jaise name@upi.');
  const validation = bankingValidateUPI(String(req.params.upiId));
  return result(req, {
    title: validation.valid ? 'Valid UPI Format' : 'Invalid UPI Format',
    summary: 'Format validation only. Account ownership verify nahi hoti.',
    inputSummary: `UPI: ${validation.normalized}`,
    mainResult: validation.valid ? 'Valid format' : 'Invalid format',
    breakdown: [
      { label: label(req, 'Normalized UPI'), value: validation.normalized || '-' },
      { label: label(req, 'Username'), value: validation.username || '-' },
      { label: label(req, 'Handle'), value: validation.handle || '-' },
    ],
    warnings: [assistantSafetyWarning(lang(req))],
  });
}

export function generateUPIPaymentLink(req: ToolExecutionRequest) {
  const missingFields = missing(['upiId'], req);
  if (missingFields.length) return needsInput(req, missingFields, 'UPI ID batao. Amount optional hai.');
  const validation = bankingValidateUPI(String(req.params.upiId));
  if (!validation.valid) return validateUPI(req);
  const link = generateUpiPaymentLink({
    upiId: validation.normalized,
    payeeName: asText(req.params.payeeName, 'Payee'),
    amount: asNumber(req.params.amount, 0),
    note: asText(req.params.note, 'Payment'),
    currency: 'INR',
  });
  return result(req, {
    title: 'UPI Payment Link',
    summary: 'UPI deep link generated locally. It does not process or confirm payment.',
    inputSummary: `UPI ${validation.normalized}, amount ${req.params.amount || 'not set'}`,
    mainResult: link,
    breakdown: [
      { label: 'UPI ID', value: validation.normalized },
      { label: 'Amount', value: req.params.amount ? assistantMoney(req, asNumber(req.params.amount), 'INR') : 'Not set' },
      { label: 'Payload', value: link },
    ],
    warnings: ['This link only opens a payment screen. It does not verify payment success.'],
  });
}

export function generateUPIQRCodePayload(req: ToolExecutionRequest) {
  const linkResult = generateUPIPaymentLink(req);
  return { ...linkResult, title: 'UPI QR Payload', summary: 'UPI QR payload ready. QR image rendering needs a QR component/library.' };
}

export function calculateFD(req: ToolExecutionRequest) {
  const missingFields = missing(['deposit', 'annualRate', 'tenure'], req);
  if (missingFields.length) return needsInput(req, missingFields, 'Deposit amount, interest rate, aur tenure batao.');
  const out = bankingFD(asNumber(req.params.deposit), asNumber(req.params.annualRate), asNumber(req.params.tenure), req.params.tenureType === 'months' ? 'months' : 'years', 4);
  return result(req, {
    title: 'FD Maturity Result',
    summary: 'Local fixed deposit calculator used.',
    inputSummary: `Deposit ${assistantMoney(req, asNumber(req.params.deposit))}, rate ${req.params.annualRate}%`,
    mainResult: assistantMoney(req, out.amount),
    breakdown: [
      { label: 'Maturity amount', value: assistantMoney(req, out.amount) },
      { label: 'Interest earned', value: assistantMoney(req, out.interest) },
      { label: 'Duration', value: `${out.years.toFixed(2)} years` },
    ],
    warnings: ['Bank compounding frequency, tax, and terms can change actual maturity.'],
  });
}

export function calculateRD(req: ToolExecutionRequest) {
  const missingFields = missing(['monthlyDeposit', 'annualRate', 'tenureMonths'], req);
  if (missingFields.length) return needsInput(req, missingFields, 'Monthly deposit, interest rate, aur tenure months batao.');
  const out = bankingRD(asNumber(req.params.monthlyDeposit), asNumber(req.params.annualRate), asNumber(req.params.tenureMonths));
  return result(req, {
    title: 'RD Maturity Result',
    summary: 'Local recurring deposit calculator used.',
    mainResult: assistantMoney(req, out.maturity),
    breakdown: [
      { label: 'Total deposited', value: assistantMoney(req, out.totalDeposited) },
      { label: 'Interest earned', value: assistantMoney(req, out.interest) },
      { label: 'Maturity amount', value: assistantMoney(req, out.maturity) },
    ],
    warnings: ['Actual bank terms/tax can vary.'],
  });
}

export function calculateSIP(req: ToolExecutionRequest) {
  const missingFields = missing(['monthlyInvestment', 'annualReturn', 'years'], req);
  if (missingFields.length) return needsInput(req, missingFields, 'Monthly investment, expected annual return, aur years batao.');
  const out = bankingSIP(asNumber(req.params.monthlyInvestment), asNumber(req.params.annualReturn), asNumber(req.params.years));
  return result(req, {
    title: 'SIP Projection',
    summary: 'Local SIP calculator used.',
    mainResult: assistantMoney(req, out.futureValue),
    breakdown: [
      { label: 'Invested amount', value: assistantMoney(req, out.invested) },
      { label: 'Estimated returns', value: assistantMoney(req, out.returns) },
      { label: 'Future value', value: assistantMoney(req, out.futureValue) },
    ],
    warnings: ['SIP returns are estimates, not guaranteed investment returns.'],
  });
}

export function calculateSimpleInterest(req: ToolExecutionRequest) {
  const missingFields = missing(['principal', 'annualRate', 'time'], req);
  if (missingFields.length) return needsInput(req, missingFields, 'Principal, rate, aur time batao.');
  const out = bankingSimpleInterest(asNumber(req.params.principal), asNumber(req.params.annualRate), asNumber(req.params.time), req.params.unit === 'months' ? 'months' : 'years');
  return result(req, {
    title: 'Simple Interest Result',
    summary: 'Local simple interest calculator used.',
    mainResult: assistantMoney(req, out.total),
    breakdown: [
      { label: 'Principal', value: assistantMoney(req, out.principal) },
      { label: 'Interest', value: assistantMoney(req, out.interest) },
      { label: 'Total', value: assistantMoney(req, out.total) },
    ],
  });
}

export function calculateCompoundInterest(req: ToolExecutionRequest) {
  const missingFields = missing(['principal', 'annualRate', 'years'], req);
  if (missingFields.length) return needsInput(req, missingFields, 'Principal, annual rate, aur years batao.');
  const out = bankingCompoundInterest(asNumber(req.params.principal), asNumber(req.params.annualRate), asNumber(req.params.years), asNumber(req.params.frequency, 4));
  return result(req, {
    title: 'Compound Interest Result',
    summary: 'Local compound interest calculator used.',
    mainResult: assistantMoney(req, out.amount),
    breakdown: [
      { label: 'Principal', value: assistantMoney(req, out.principal) },
      { label: 'Interest', value: assistantMoney(req, out.interest) },
      { label: 'Final amount', value: assistantMoney(req, out.amount) },
      { label: 'Effective return', value: `${out.effectiveReturn}%` },
    ],
  });
}

export function calculateSplitPayment(req: ToolExecutionRequest) {
  const missingFields = missing(['amount', 'people'], req);
  if (missingFields.length) return needsInput(req, missingFields, 'Total amount aur people count batao.');
  const amount = asNumber(req.params.amount);
  const people = asNumber(req.params.people);
  if (amount <= 0 || people <= 0) return needsInput(req, ['amount', 'people'], 'Amount and people count greater than 0 hone chahiye.');
  const tip = amount * asNumber(req.params.tipPercent, 0) / 100;
  const total = amount + tip;
  return result(req, {
    title: 'Split Payment Result',
    summary: 'Local split calculator used.',
    mainResult: assistantMoney(req, total / people),
    breakdown: [
      { label: 'Base amount', value: assistantMoney(req, amount) },
      { label: 'Tip/extra', value: assistantMoney(req, tip) },
      { label: 'Total', value: assistantMoney(req, total) },
      { label: 'Per person', value: assistantMoney(req, total / people) },
    ],
  });
}

export function calculateTripBudget(req: ToolExecutionRequest) {
  const people = Math.max(1, asNumber(req.params.people, 1));
  const days = Math.max(1, asNumber(req.params.days, 1));
  const transport = asNumber(req.params.transport, 0);
  const stay = asNumber(req.params.stayPerNight, 2500) * Math.max(0, days - 1);
  const food = asNumber(req.params.foodPerDay, 700) * days * people;
  const activities = asNumber(req.params.activities, 1000) * people;
  const buffer = (transport + stay + food + activities) * 0.1;
  const total = transport + stay + food + activities + buffer;
  return result(req, {
    title: 'Trip Budget Estimate',
    summary: 'Local travel budget estimate used. Adjust exact costs in the full tool.',
    mainResult: assistantMoney(req, total),
    breakdown: [
      { label: 'Transport', value: assistantMoney(req, transport) },
      { label: 'Stay', value: assistantMoney(req, stay) },
      { label: 'Food', value: assistantMoney(req, food) },
      { label: 'Activities', value: assistantMoney(req, activities) },
      { label: 'Emergency buffer', value: assistantMoney(req, buffer) },
      { label: 'Per person', value: assistantMoney(req, total / people) },
    ],
    warnings: ['Live hotel, flight, fuel, and map data require backend/API integration.'],
  });
}

export function generateImagePrompt(req: ToolExecutionRequest) {
  const spec = getImageGenerationSpec(req.tool.id) || getImageGenerationSpec('ai-image-prompt-generator');
  if (!spec) return needsInput(req, ['subject'], 'Image prompt tool unavailable.');
  const subject = asText(req.params.subject || req.params.productName || req.params.topic, req.message);
  const out = buildResultForSpec(spec, { ...spec.initialValues, mainSubject: subject, videoTopic: subject, productName: subject, style: asText(req.params.style, 'cinematic'), scene: subject });
  return result(req, {
    title: 'Image Prompt Generated',
    summary: 'Local image prompt template used. No image was generated.',
    mainResult: out.shortPrompt || out.prompt.slice(0, 160),
    breakdown: [
      { label: 'Prompt', value: out.prompt },
      { label: 'Negative prompt', value: out.negativePrompt || 'Not required' },
    ],
    warnings: ['This creates a prompt only. Real image generation requires backend/API integration.'],
    text: `${out.prompt}\n\nNegative prompt:\n${out.negativePrompt}`,
  });
}

export function generateVideoPrompt(req: ToolExecutionRequest) {
  const spec = getVideoGenerationSpec(req.tool.id) || getVideoGenerationSpec('ai-video-prompt-generator');
  if (!spec) return needsInput(req, ['subject'], 'Video prompt tool unavailable.');
  const subject = asText(req.params.subject || req.params.productName || req.params.topic, req.message);
  const out = buildVideoResult(spec, { ...spec.initialValues, mainSubject: subject, subject, actionMotion: 'smooth cinematic motion', style: asText(req.params.style, 'cinematic') });
  return result(req, {
    title: 'Video Prompt Generated',
    summary: 'Local video prompt template used. No video was generated.',
    mainResult: out.primaryText.slice(0, 180),
    breakdown: [
      { label: 'Prompt', value: out.primaryText },
      { label: 'Negative prompt', value: out.negativePrompt || 'Not required' },
    ],
    warnings: ['This creates a prompt only. Real video generation requires backend/API integration.'],
    text: `${out.primaryText}\n\nNegative prompt:\n${out.negativePrompt}`,
  });
}

export function generateYouTubeShortsScript(req: ToolExecutionRequest) {
  const spec = getVideoGenerationSpec('youtube-shorts-script-generator');
  const topic = asText(req.params.topic || req.params.productName || req.params.subject, req.message);
  const out = spec ? buildVideoResult(spec, { ...spec.initialValues, topic, niche: 'product review', length: '30 seconds', tone: 'viral' }) : null;
  return result(req, {
    title: 'Short Video Script',
    summary: 'Local short-form script template used.',
    mainResult: out?.primaryText.split('\n')[0] || `Hook for ${topic}`,
    breakdown: [{ label: 'Script', value: out?.primaryText || `Hook: ${topic}\nScene 1: Show problem\nScene 2: Show solution\nCTA: Follow for more.` }],
    text: out?.primaryText,
  });
}

export function generateProductDescription(req: ToolExecutionRequest) {
  const product = asText(req.params.productName || req.params.product, req.message);
  const benefits = asText(req.params.benefits, 'premium quality, easy use, reliable performance');
  const text = `${product}\n\nA polished product description:\n${product} is designed for customers who want ${benefits}. It combines practical value, clean presentation, and everyday usability.\n\nKey benefits:\n- Solves a clear customer need\n- Easy to understand and buy\n- Suitable for marketplace and store pages\n\nCTA: Order ${product} today and upgrade your daily experience.`;
  return result(req, { title: 'Product Description', summary: 'Local e-commerce copy template used.', mainResult: `${product} description ready`, breakdown: [{ label: 'Description', value: text }], text });
}

export function generateProductTitle(req: ToolExecutionRequest) {
  const product = asText(req.params.productName || req.params.product, req.message);
  const keyword = asText(req.params.keywords || req.params.keyword, 'premium');
  const titles = [
    `${product} - ${keyword} Quality for Everyday Use`,
    `Premium ${product} for Home, Work and Gifting`,
    `${product} with Modern Design and Reliable Performance`,
    `Best ${product} for Smart Buyers`,
  ];
  return result(req, { title: 'Product Title Ideas', summary: 'Local product title templates used.', mainResult: titles[0], breakdown: titles.map((value, index) => ({ label: `Title ${index + 1}`, value })), text: titles.join('\n') });
}

export function generateSEOContent(req: ToolExecutionRequest) {
  const topic = asText(req.params.topic || req.params.productName || req.params.keyword, req.message);
  const keyword = asText(req.params.keyword, topic.split(' ').slice(0, 4).join(' '));
  const title = `${topic} - Free Online Tool and Guide`;
  const description = `Use this ${topic} resource to create fast, practical, and SEO-friendly results online. Includes examples, tips, and copy-ready output.`;
  const text = `SEO Title:\n${title}\n\nMeta Description:\n${description}\n\nKeywords:\n${keyword}, ${topic}, online tool, free generator, productivity`;
  return result(req, { title: 'SEO Content', summary: 'Local SEO template used.', mainResult: title, breakdown: [{ label: 'SEO title', value: title }, { label: 'Meta description', value: description }], text });
}

export function generateWeddingInvitationText(req: ToolExecutionRequest) {
  const text = `With joy and blessings, we invite you to celebrate the wedding ceremony.\n\nTogether with our families, we request your presence for this special occasion.\n\nBride & Groom: ${asText(req.params.brideName, 'Bride')} and ${asText(req.params.groomName, 'Groom')}\nDate: ${asText(req.params.date, 'Wedding date')}\nVenue: ${asText(req.params.venue, 'Wedding venue')}\n\nYour presence will make our celebration complete.`;
  return result(req, { title: 'Wedding Invitation Text', summary: 'Local invitation wording template used.', mainResult: 'Wedding invite text ready', breakdown: [{ label: 'Invitation', value: text }], text });
}

export function generateMarketingAdCopy(req: ToolExecutionRequest) {
  const product = asText(req.params.product || req.params.productName, req.message);
  const audience = asText(req.params.audience, 'your ideal customers');
  const offer = asText(req.params.offer, 'special offer');
  const text = `Hook: Tired of guessing what works?\n\nPrimary copy:\n${product} helps ${audience} get a better result with less effort. Simple, practical, and ready to use.\n\nOffer:\nTry ${offer} today.\n\nCTA:\nGet started now.`;
  return result(req, { title: 'Marketing Ad Copy', summary: 'Local ad copy template used.', mainResult: 'Ad copy ready', breakdown: [{ label: 'Ad copy', value: text }], text });
}

export function generateBusinessPlanOutline(req: ToolExecutionRequest) {
  const idea = asText(req.params.businessIdea || req.params.business, req.message);
  const text = `Business Plan Outline: ${idea}\n\n1. Problem\nDefine the customer pain point clearly.\n\n2. Solution\nExplain how ${idea} solves it.\n\n3. Target Market\nWho buys, why they buy, and where to reach them.\n\n4. Offer\nCore product/service, pricing, and package.\n\n5. Marketing\nSEO, social media, ads, partnerships, and referrals.\n\n6. Operations\nTeam, tools, delivery workflow, and support.\n\n7. Revenue Model\nOne-time sales, subscription, services, or hybrid.\n\n8. Next 30 Days\nValidate demand, launch MVP, collect feedback, improve.`;
  return result(req, { title: 'Business Plan Outline', summary: 'Local business planning template used.', mainResult: `${idea} plan outline ready`, breakdown: [{ label: 'Outline', value: text }], text });
}

export function generateResumeSummary(req: ToolExecutionRequest) {
  const role = asText(req.params.role, 'professional');
  const skills = asText(req.params.skills, 'communication, ownership, problem solving');
  const text = `Results-driven ${role} with practical experience in ${skills}. Strong at understanding business goals, executing structured work, and improving outcomes through clear communication and consistent delivery.`;
  return result(req, { title: 'Resume Summary', summary: 'Local resume summary template used.', mainResult: text, breakdown: [{ label: 'Summary', value: text }], text });
}

export function generateDailyPlanner(req: ToolExecutionRequest) {
  const tasks = asText(req.params.tasks, req.message);
  const items = tasks.split(/,|\band\b|\baur\b/i).map(item => item.trim()).filter(Boolean).slice(0, 8);
  const text = `Daily Planner\n\nMorning focus:\n- ${items[0] || 'Top priority task'}\n\nDeep work:\n${items.slice(1, 4).map(item => `- ${item}`).join('\n') || '- Complete main work block'}\n\nAdmin/light tasks:\n${items.slice(4).map(item => `- ${item}`).join('\n') || '- Messages, review, cleanup'}\n\nEnd of day:\n- Review progress\n- Plan tomorrow's top 3 tasks`;
  return result(req, { title: 'Daily Planner', summary: 'Local planner template used.', mainResult: 'Daily plan ready', breakdown: [{ label: 'Plan', value: text }], text });
}

export function generateChecklist(req: ToolExecutionRequest) {
  const topic = asText(req.params.topic || req.params.subject, req.message);
  const items = ['Goal clear', 'Required inputs ready', 'Main task completed', 'Quality checked', 'Copy/download saved', 'Next step planned'];
  const text = `${topic} Checklist\n${items.map(item => `[ ] ${item}`).join('\n')}`;
  return result(req, { title: 'Checklist', summary: 'Local checklist template used.', mainResult: `${items.length} checklist items`, breakdown: items.map((item, index) => ({ label: `Item ${index + 1}`, value: item })), text });
}

export function generateDomainNameIdeas(req: ToolExecutionRequest) {
  const business = asText(req.params.business || req.params.topic, req.message).replace(/[^a-zA-Z0-9\s]/g, '').trim() || 'brand';
  const base = business.split(/\s+/).filter(Boolean).slice(0, 2).join('').toLowerCase() || 'brand';
  const ideas = [`get${base}.com`, `${base}hub.com`, `${base}ly.com`, `${base}tools.com`, `try${base}.com`, `${base}studio.com`];
  return result(req, { title: 'Domain Name Ideas', summary: 'Local naming templates used. Availability is not checked.', mainResult: ideas[0], breakdown: ideas.map((idea, index) => ({ label: `Idea ${index + 1}`, value: idea })), warnings: ['Domain availability requires registrar/API lookup.'], text: ideas.join('\n') });
}

export const localAssistantToolHandlers: Record<string, (req: ToolExecutionRequest) => AssistantToolResult> = {
  calculateEMI,
  validateIFSC,
  validateUPI,
  generateUPIPaymentLink,
  calculateFD,
  calculateRD,
  calculateSIP,
  calculateSimpleInterest,
  calculateCompoundInterest,
  calculateSplitPayment,
  calculateTripBudget,
  generateImagePrompt,
  generateVideoPrompt,
  generateYouTubeShortsScript,
  generateProductDescription,
  generateProductTitle,
  generateSEOContent,
  generateWeddingInvitationText,
  generateMarketingAdCopy,
  generateBusinessPlanOutline,
  generateResumeSummary,
  generateDailyPlanner,
  generateChecklist,
  generateDomainNameIdeas,
  generateUPIQRCodePayload,
};
