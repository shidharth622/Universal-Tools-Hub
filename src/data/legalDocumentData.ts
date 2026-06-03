export const standardLegalDisclaimer =
  'This tool provides general legal document templates for informational purposes only and is not legal advice. Laws vary by country, state, and situation. Please consult a qualified lawyer before using, signing, or relying on any legal document.';

export const strongLegalDisclaimer =
  `${standardLegalDisclaimer} This document may create legal rights or obligations. Review with a qualified legal professional before use.`;

export const veryStrongLegalDisclaimer =
  `${standardLegalDisclaimer} This is only a draft template and may have legal consequences. Consult a lawyer before sending, signing, notarizing, or relying on it.`;

export const websitePolicyTypes = ['privacy policy', 'terms and conditions', 'refund policy', 'cookie policy', 'shipping policy', 'return policy', 'disclaimer'];
export const agreementTypes = ['NDA', 'rent agreement', 'lease agreement', 'freelance contract', 'service agreement', 'business agreement', 'partnership agreement', 'co-founder agreement'];
export const employmentTypes = ['employment contract', 'offer letter', 'experience letter', 'relieving letter', 'resignation acceptance letter'];
export const letterTypes = ['demand letter', 'cease and desist', 'authorization letter', 'consent letter', 'legal notice', 'affidavit'];

export function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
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

export function formatDate(value: string) {
  if (!value) return '[Date]';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
}

export function signatureBlock(names: string, witness = false) {
  const parties = names.split(/,|\n/).map(x => x.trim()).filter(Boolean);
  return [
    ...parties.map(name => `\nSignature: ______________________\nName: ${name}\nDate: ______________________`),
    witness ? '\nWitness 1: ______________________\nWitness 2: ______________________' : '',
  ].join('\n');
}

export const commonClauses = {
  governingLaw: (law: string) => `This document shall be governed by the laws of ${law || '[Jurisdiction]'}.`,
  confidentiality: 'Each party agrees to keep confidential information private and use it only for the permitted purpose.',
  termination: (notice: string) => `Either party may terminate this arrangement by giving ${notice || '[Notice Period]'} written notice, unless otherwise required by law or agreement.`,
  dispute: (method: string) => `Any dispute should first be resolved through good faith discussion. If unresolved, the parties may use ${method || 'mediation, arbitration, or competent courts as applicable'}.`,
};
