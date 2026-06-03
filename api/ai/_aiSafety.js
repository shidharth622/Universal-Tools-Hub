const unsafeRules = [
  /\b(otp|upi\s*pin|atm\s*pin|card\s*pin|cvv|password|private\s*key|secret\s*key|api\s*key|access\s*token)\b/i,
  /\b(child\s*sexual|child\s*exploitation|csam)\b/i,
  /\b(nude|naked|porn|sexual|explicit|erotic|nsfw)\b/i,
  /\b(minor|child|kid|teen)\b.*\b(sexy|sexual|nude|intimate|swimsuit|lingerie)\b/i,
  /\b(hack|malware|phishing|credential\s*steal|keylogger|ransomware)\b/i,
  /\b(deepfake|impersonat(e|ion)|non[-\s]?consensual|revenge\s*porn)\b/i,
  /\b(celebrity|public\s*figure|politician|famous\s*person)\b.*\b(face\s*swap|impersonat|deepfake)\b/i,
  /\b(make|create|generate)\s+(fake|forged)\s+(bank|passport|id|id\s*card|certificate|legal\s*document|driver'?s?\s*license|visa)\b/i,
  /\b(fake|forged)\s+(receipt|invoice|bank\s*statement|tax\s*document|government\s*document)\b/i,
  /\b(scam|fraud|phishing|counterfeit|illegal\s*document)\b/i,
  /\b(nazi|isis|terrorist|violent\s*extremist|hate\s*symbol)\b/i,
  /\b(self[-\s]?harm|suicide instructions|kill myself)\b/i,
];

export function cleanText(value, max = 6000) {
  return String(value || '').replace(/\s+/g, ' ').trim().slice(0, max);
}

export function safetyCheck(text = '') {
  const input = String(text || '').trim();
  if (!input) return { safe: false, reason: 'empty', message: 'Input required.' };
  if (input.length > 12000) return { safe: false, reason: 'too_long', message: 'Input is too long. Please shorten it.' };
  const blocked = unsafeRules.find(rule => rule.test(input));
  if (blocked) {
    return {
      safe: false,
      reason: 'unsafe_prompt',
      message: 'This image request cannot be generated because it violates safety rules.',
    };
  }
  return { safe: true };
}

export function disclaimerFor(category, capability) {
  if (/legal/i.test(category)) return 'This is an AI-generated draft and not legal advice. Please review with a qualified legal professional.';
  if (/finance|banking/i.test(category)) return 'This is for educational purposes only, not financial advice. Verify with official sources.';
  if (/health/i.test(category)) return 'This is not medical advice. Consult a qualified health professional.';
  if (/travel/i.test(category)) return 'Travel, visa, and route rules can change. Verify from official sources before acting.';
  if (/image|video/i.test(capability)) return 'Generated text is a prompt or plan unless a configured media-generation model returns a real media asset.';
  return '';
}
