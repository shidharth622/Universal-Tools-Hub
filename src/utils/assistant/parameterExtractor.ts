export function parseAssistantNumber(value: string) {
  const text = value.toLowerCase().replace(/,/g, '').trim();
  const match = text.match(/(\d+(?:\.\d+)?)/);
  if (!match) return null;
  const base = Number(match[1]);
  if (!Number.isFinite(base)) return null;
  if (/\b(crore|cr)\b/.test(text)) return base * 10000000;
  if (/\b(lakh|lac|l)\b/.test(text)) return base * 100000;
  if (/\b(thousand|k)\b/.test(text)) return base * 1000;
  return base;
}

export function extractNumbers(message: string) {
  const matches = message.match(/\d+(?:,\d{2,3})*(?:\.\d+)?\s*(?:crore|cr|lakh|lac|thousand|k|months?|years?|yrs?|%)?/gi) || [];
  return matches.map(item => ({ raw: item, value: parseAssistantNumber(item) })).filter(item => item.value !== null) as Array<{ raw: string; value: number }>;
}

export function extractPercent(message: string) {
  const match = message.match(/(\d+(?:\.\d+)?)\s*%|\b(\d+(?:\.\d+)?)\s*(?:percent|interest|rate|return)\b/i);
  const value = Number(match?.[1] || match?.[2]);
  return Number.isFinite(value) ? value : undefined;
}

export function extractTenure(message: string) {
  const years = message.match(/(\d+(?:\.\d+)?)\s*(?:years?|yrs?|saal)/i);
  if (years) return { tenure: Number(years[1]), tenureType: 'years' as const, months: Number(years[1]) * 12 };
  const months = message.match(/(\d+(?:\.\d+)?)\s*(?:months?|mahine)/i);
  if (months) return { tenure: Number(months[1]), tenureType: 'months' as const, months: Number(months[1]) };
  return {};
}

export function extractIFSC(message: string) {
  return message.toUpperCase().match(/\b[A-Z]{4}0[A-Z0-9]{6}\b/)?.[0];
}

export function extractUPI(message: string) {
  return message.match(/\b[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9]{2,64}\b/)?.[0];
}

export function extractTopic(message: string, fallback = 'your topic') {
  return message
    .replace(/\b(generate|generator|calculate|calculator|validate|karo|banao|please|for|ke liye|prompt|script|tool|open|kholo)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160) || fallback;
}

export function extractAssistantParams(message: string, handlerName: string): Record<string, string | number | boolean | undefined> {
  const numbers = extractNumbers(message);
  const percent = extractPercent(message);
  const tenure = extractTenure(message);
  const upiId = extractUPI(message);
  const ifsc = extractIFSC(message);
  const topic = extractTopic(message);
  const params: Record<string, string | number | boolean | undefined> = { topic };

  if (handlerName === 'calculateEMI') {
    params.loanAmount = numbers.find(item => !/%|years?|months?|yrs?/i.test(item.raw))?.value;
    params.annualRate = percent;
    params.tenure = tenure.tenure;
    params.tenureType = tenure.tenureType;
  }
  if (handlerName === 'validateIFSC') params.ifsc = ifsc;
  if (handlerName === 'validateUPI') params.upiId = upiId;
  if (handlerName === 'generateUPIPaymentLink' || handlerName === 'generateUPIQRCodePayload') {
    params.upiId = upiId;
    params.amount = numbers.find(item => !/%|years?|months?|yrs?/i.test(item.raw))?.value;
    params.payeeName = 'Payee';
    params.note = topic;
  }
  if (['calculateFD', 'calculateRD', 'calculateSIP', 'calculateSimpleInterest', 'calculateCompoundInterest'].includes(handlerName)) {
    params.deposit = numbers[0]?.value;
    params.monthlyDeposit = numbers[0]?.value;
    params.monthlyInvestment = numbers[0]?.value;
    params.principal = numbers[0]?.value;
    params.annualRate = percent;
    params.annualReturn = percent;
    params.tenure = tenure.tenure;
    params.tenureType = tenure.tenureType;
    params.tenureMonths = tenure.months;
    params.years = tenure.tenureType === 'years' ? tenure.tenure : tenure.months ? tenure.months / 12 : undefined;
    params.time = tenure.tenure;
    params.unit = tenure.tenureType;
    params.frequency = 4;
  }
  if (handlerName === 'calculateSplitPayment') {
    params.amount = numbers[0]?.value;
    params.people = numbers[1]?.value;
    params.tipPercent = percent || 0;
  }
  if (handlerName === 'calculateTripBudget') {
    params.people = numbers[0]?.value || 1;
    params.days = numbers[1]?.value || tenure.tenure || 1;
  }
  if (/product|title|description|ad|image|video|seo|business|resume|planner|checklist|domain|wedding/i.test(handlerName)) {
    params.subject = topic;
    params.productName = topic;
    params.product = topic;
    params.businessIdea = topic;
    params.role = topic;
    params.tasks = topic;
    params.business = topic;
    params.keyword = topic.split(' ').slice(0, 4).join(' ');
    params.style = /cinematic|luxury|minimal|viral|professional/i.exec(message)?.[0] || 'professional';
  }
  return params;
}
