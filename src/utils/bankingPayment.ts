import { formatGlobalCurrency } from './currency/formatCurrency';
import { formatLocalizedNumber, parseLocalizedNumber, type NumberFormatMode } from './format/formatNumber';

export const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
export const UPI_REGEX = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9]{2,64}$/;

export type KeyValueResult = Record<string, string | number | boolean | null | undefined>;

type StoredLocalePreferences = {
  locale?: string;
  numberFormat?: NumberFormatMode;
};

function localePreferences(): StoredLocalePreferences {
  try {
    return JSON.parse(localStorage.getItem('uthub_global_locale_preferences') || '{}') as StoredLocalePreferences;
  } catch {
    return {};
  }
}

function activeLocale() {
  return localePreferences().locale || 'en-US';
}

function activeNumberFormat() {
  return localePreferences().numberFormat || 'auto';
}

export function toNumber(value: string | number, fallback = 0) {
  const n = typeof value === 'number' ? value : parseLocalizedNumber(value, activeLocale());
  return Number.isFinite(n) ? n : fallback;
}

export function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatMoney(value: number, currency = 'INR') {
  try {
    return formatGlobalCurrency(Number.isFinite(value) ? value : 0, currency, activeLocale(), activeNumberFormat());
  } catch {
    return `${currency} ${roundMoney(value).toLocaleString(activeLocale())}`;
  }
}

export function formatNumber(value: number, maximumFractionDigits = 2) {
  return formatLocalizedNumber(Number.isFinite(value) ? value : 0, activeLocale(), { maximumFractionDigits }, activeNumberFormat());
}

export function normalizeIFSC(input: string) {
  return input.trim().replace(/\s+/g, '').toUpperCase();
}

export function validateIFSC(input: string) {
  const normalized = normalizeIFSC(input);
  const valid = IFSC_REGEX.test(normalized);
  return {
    normalized,
    valid,
    bankCode: normalized.slice(0, 4),
    branchCode: normalized.slice(5),
    message: valid
      ? 'Valid IFSC format. This does not verify branch existence.'
      : 'Invalid IFSC format. It must be 11 characters: 4 letters, 0, then 6 letters or digits.',
  };
}

export function normalizeUPI(input: string) {
  return input.trim();
}

export function validateUPI(input: string) {
  const normalized = normalizeUPI(input);
  const valid = UPI_REGEX.test(normalized);
  const [username = '', handle = ''] = normalized.split('@');
  return {
    normalized,
    valid,
    username,
    handle,
    message: valid
      ? 'Valid UPI ID format. Format valid does not mean the account exists.'
      : 'Please enter a valid UPI ID such as name@upi or mobile@ybl.',
  };
}

export interface UpiPaymentInput {
  upiId: string;
  payeeName: string;
  amount?: number;
  note?: string;
  currency?: string;
  transactionRef?: string;
}

export function generateUpiPaymentLink(input: UpiPaymentInput) {
  const params = new URLSearchParams();
  params.set('pa', normalizeUPI(input.upiId));
  params.set('pn', input.payeeName.trim());
  if (input.amount && input.amount > 0) params.set('am', String(roundMoney(input.amount)));
  params.set('cu', input.currency || 'INR');
  if (input.note?.trim()) params.set('tn', input.note.trim());
  if (input.transactionRef?.trim()) params.set('tr', input.transactionRef.trim());
  return `upi://pay?${params.toString()}`;
}

export function calculateEMI(principal: number, annualRate: number, tenure: number, tenureType: 'months' | 'years') {
  const months = tenureType === 'years' ? tenure * 12 : tenure;
  if (principal <= 0 || months <= 0 || annualRate < 0) throw new Error('Enter a positive loan amount, valid rate, and positive tenure.');
  const monthlyRate = annualRate / 12 / 100;
  const emi = monthlyRate === 0
    ? principal / months
    : (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
  const totalPayment = emi * months;
  return {
    months,
    monthlyRate,
    emi: roundMoney(emi),
    totalInterest: roundMoney(totalPayment - principal),
    totalPayment: roundMoney(totalPayment),
    principal: roundMoney(principal),
  };
}

export function calculateLoanEligibility(
  monthlyIncome: number,
  existingEmi: number,
  annualRate: number,
  tenureYears: number,
  emiRatio: number,
) {
  if (monthlyIncome <= 0 || annualRate < 0 || tenureYears <= 0 || emiRatio <= 0) {
    throw new Error('Enter positive income, tenure, and EMI capacity ratio.');
  }
  const months = tenureYears * 12;
  const availableEmi = monthlyIncome * (emiRatio / 100) - Math.max(existingEmi, 0);
  if (availableEmi <= 0) {
    return {
      months,
      availableEmi: roundMoney(availableEmi),
      eligibleAmount: 0,
      warning: 'Existing EMI is too high for the selected EMI-to-income ratio.',
    };
  }
  const monthlyRate = annualRate / 12 / 100;
  const eligibleAmount = monthlyRate === 0
    ? availableEmi * months
    : availableEmi * ((Math.pow(1 + monthlyRate, months) - 1) / (monthlyRate * Math.pow(1 + monthlyRate, months)));
  return {
    months,
    availableEmi: roundMoney(availableEmi),
    eligibleAmount: roundMoney(eligibleAmount),
    warning: '',
  };
}

export function calculateSimpleInterest(principal: number, annualRate: number, time: number, unit: 'years' | 'months') {
  if (principal <= 0 || annualRate < 0 || time <= 0) throw new Error('Enter positive principal, valid rate, and positive time.');
  const years = unit === 'months' ? time / 12 : time;
  const interest = (principal * annualRate * years) / 100;
  return {
    years,
    interest: roundMoney(interest),
    total: roundMoney(principal + interest),
    principal: roundMoney(principal),
  };
}

export function calculateCompoundInterest(principal: number, annualRate: number, years: number, frequency: number) {
  if (principal <= 0 || annualRate < 0 || years <= 0 || frequency <= 0) throw new Error('Enter positive principal, valid rate, time, and frequency.');
  const amount = principal * Math.pow(1 + annualRate / 100 / frequency, frequency * years);
  return {
    amount: roundMoney(amount),
    interest: roundMoney(amount - principal),
    principal: roundMoney(principal),
    effectiveReturn: principal ? roundMoney(((amount - principal) / principal) * 100) : 0,
  };
}

export function calculateFD(deposit: number, annualRate: number, tenure: number, tenureType: 'months' | 'years', frequency: number) {
  const years = tenureType === 'months' ? tenure / 12 : tenure;
  const result = calculateCompoundInterest(deposit, annualRate, years, frequency);
  return { ...result, years };
}

export function calculateRD(monthlyDeposit: number, annualRate: number, tenureMonths: number) {
  if (monthlyDeposit <= 0 || annualRate < 0 || tenureMonths <= 0) throw new Error('Enter positive monthly deposit, valid rate, and tenure.');
  const monthlyRate = annualRate / 12 / 100;
  let maturity = 0;
  for (let month = 1; month <= tenureMonths; month += 1) {
    const remainingMonths = tenureMonths - month + 1;
    maturity += monthlyDeposit * Math.pow(1 + monthlyRate, remainingMonths);
  }
  const totalDeposited = monthlyDeposit * tenureMonths;
  return {
    totalDeposited: roundMoney(totalDeposited),
    interest: roundMoney(maturity - totalDeposited),
    maturity: roundMoney(maturity),
  };
}

export function calculateSIP(monthlyInvestment: number, annualReturn: number, years: number) {
  if (monthlyInvestment <= 0 || annualReturn < 0 || years <= 0) throw new Error('Enter positive investment, valid return, and duration.');
  const months = years * 12;
  const monthlyRate = annualReturn / 12 / 100;
  const futureValue = monthlyRate === 0
    ? monthlyInvestment * months
    : monthlyInvestment * (((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate));
  const invested = monthlyInvestment * months;
  return {
    months,
    invested: roundMoney(invested),
    returns: roundMoney(futureValue - invested),
    futureValue: roundMoney(futureValue),
  };
}

export function calculateBankCharges(
  amount: number,
  chargeType: 'percentage' | 'fixed' | 'percentage plus fixed',
  percentage: number,
  fixed: number,
  taxPercent: number,
) {
  if (amount <= 0 || percentage < 0 || fixed < 0 || taxPercent < 0) throw new Error('Enter a valid amount and non-negative charge values.');
  const percentageCharge = chargeType.includes('percentage') ? amount * (percentage / 100) : 0;
  const fixedCharge = chargeType.includes('fixed') ? fixed : 0;
  const baseCharge = percentageCharge + fixedCharge;
  const tax = baseCharge * (taxPercent / 100);
  const totalCharge = baseCharge + tax;
  return {
    amount: roundMoney(amount),
    baseCharge: roundMoney(baseCharge),
    tax: roundMoney(tax),
    totalCharge: roundMoney(totalCharge),
    netAmount: roundMoney(amount - totalCharge),
    totalDebit: roundMoney(amount + totalCharge),
  };
}

export function calculateTransferCharges(amount: number, baseCharge: number, taxPercent: number) {
  if (amount <= 0 || baseCharge < 0 || taxPercent < 0) throw new Error('Enter a valid transfer amount and non-negative charges.');
  const tax = baseCharge * (taxPercent / 100);
  return {
    transferAmount: roundMoney(amount),
    baseCharge: roundMoney(baseCharge),
    tax: roundMoney(tax),
    totalDebit: roundMoney(amount + baseCharge + tax),
  };
}

export interface ReceiptInput {
  receiptNumber: string;
  payerName: string;
  receiverName: string;
  amount: number;
  paymentMode: string;
  transactionId?: string;
  paymentDate: string;
  purpose?: string;
  currency: string;
}

export function buildReceiptText(input: ReceiptInput) {
  return [
    `Payment Receipt: ${input.receiptNumber || 'Not provided'}`,
    `Date: ${input.paymentDate || 'Not provided'}`,
    `Payer: ${input.payerName || 'Not provided'}`,
    `Receiver: ${input.receiverName || 'Not provided'}`,
    `Amount: ${formatMoney(input.amount, input.currency)}`,
    `Mode: ${input.paymentMode}`,
    input.transactionId ? `Transaction ID: ${input.transactionId}` : '',
    input.purpose ? `Purpose: ${input.purpose}` : '',
    'Note: This receipt is generated from user-entered details and does not verify payment.',
  ].filter(Boolean).join('\n');
}

export function buildReceiptHtml(input: ReceiptInput) {
  const esc = (value: string) => value.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] || ch));
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Payment Receipt ${esc(input.receiptNumber || '')}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 32px; color: #111827; }
    .receipt { max-width: 720px; border: 1px solid #d1d5db; padding: 28px; border-radius: 8px; }
    h1 { margin: 0 0 16px; font-size: 24px; }
    .row { display: flex; justify-content: space-between; gap: 16px; padding: 8px 0; border-bottom: 1px solid #f3f4f6; }
    .label { color: #6b7280; }
    .amount { font-size: 26px; font-weight: 700; margin: 16px 0; }
    .notice { margin-top: 20px; font-size: 12px; color: #92400e; }
  </style>
</head>
<body>
  <main class="receipt">
    <h1>Payment Receipt</h1>
    <div class="amount">${esc(formatMoney(input.amount, input.currency))}</div>
    ${[
      ['Receipt Number', input.receiptNumber],
      ['Payment Date', input.paymentDate],
      ['Payer', input.payerName],
      ['Receiver', input.receiverName],
      ['Payment Mode', input.paymentMode],
      ['Transaction ID', input.transactionId || 'Not provided'],
      ['Purpose', input.purpose || 'Not provided'],
    ].map(([label, value]) => `<div class="row"><span class="label">${esc(label)}</span><strong>${esc(value)}</strong></div>`).join('')}
    <p class="notice">This receipt is generated from user-entered details and does not verify payment.</p>
  </main>
</body>
</html>`;
}

export function generateTransactionNotes(input: {
  purpose: string;
  customPurpose?: string;
  payer?: string;
  receiver?: string;
  dateOrMonth?: string;
  amount?: number;
  currency?: string;
  tone: 'short' | 'professional' | 'simple';
}) {
  const purpose = input.purpose === 'custom' ? input.customPurpose || 'payment' : input.purpose;
  const amount = input.amount && input.amount > 0 ? formatMoney(input.amount, input.currency || 'INR') : '';
  const parties = [input.payer, input.receiver].filter(Boolean).join(' to ');
  const date = input.dateOrMonth ? ` for ${input.dateOrMonth}` : '';
  const base = [purpose, parties, amount].filter(Boolean).join(' - ');
  const short = `${purpose}${date}${amount ? ` ${amount}` : ''}`.trim();
  const simple = `${base}${date}`.trim();
  const professional = `Payment towards ${purpose}${date}${parties ? ` (${parties})` : ''}${amount ? ` - ${amount}` : ''}.`.trim();
  const selected = input.tone === 'professional' ? professional : input.tone === 'short' ? short : simple;
  return {
    note: selected,
    upiNote: selected.slice(0, 80),
    bankRemark: selected.slice(0, 120),
    receiptNote: professional,
  };
}

export interface SplitPerson {
  name: string;
  value: number;
}

export function calculateSplitPayment(total: number, people: SplitPerson[], type: 'equal' | 'percentage' | 'custom amount') {
  if (total <= 0 || people.length === 0) throw new Error('Enter a valid total amount and at least one person.');
  const cleanPeople = people.map((person, index) => ({
    name: person.name.trim() || `Person ${index + 1}`,
    value: Number.isFinite(person.value) ? person.value : 0,
  }));
  let rows: Array<{ name: string; amount: number; value: number }> = [];
  if (type === 'equal') {
    rows = cleanPeople.map(person => ({ name: person.name, amount: roundMoney(total / cleanPeople.length), value: 0 }));
  } else if (type === 'percentage') {
    const totalPercent = cleanPeople.reduce((sum, person) => sum + person.value, 0);
    if (Math.abs(totalPercent - 100) > 0.01) throw new Error('Total percentage must equal 100.');
    rows = cleanPeople.map(person => ({ name: person.name, amount: roundMoney(total * person.value / 100), value: person.value }));
  } else {
    rows = cleanPeople.map(person => ({ name: person.name, amount: roundMoney(person.value), value: person.value }));
  }
  const assigned = rows.reduce((sum, row) => sum + row.amount, 0);
  return {
    rows,
    assigned: roundMoney(assigned),
    remaining: roundMoney(total - assigned),
  };
}

export function maskAccountNumber(accountNumber: string, visibleDigits: number, maskCharacter: string) {
  const clean = accountNumber.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9-]{4,40}$/.test(clean)) throw new Error('Enter a valid account number using letters, digits, or hyphen.');
  const safeVisible = Math.max(0, Math.min(visibleDigits, clean.length));
  return `${maskCharacter.repeat(Math.max(clean.length - safeVisible, 0))}${clean.slice(clean.length - safeVisible)}`;
}

export function validateIBAN(input: string) {
  const normalized = input.replace(/\s+/g, '').toUpperCase();
  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{8,30}$/.test(normalized)) {
    return {
      normalized,
      valid: false,
      countryCode: normalized.slice(0, 2),
      checkDigits: normalized.slice(2, 4),
      bban: normalized.slice(4),
      message: 'Invalid IBAN format.',
    };
  }
  const rearranged = normalized.slice(4) + normalized.slice(0, 4);
  let remainder = 0;
  for (const char of rearranged) {
    const value = /[A-Z]/.test(char) ? String(char.charCodeAt(0) - 55) : char;
    for (const digit of value) {
      remainder = (remainder * 10 + Number(digit)) % 97;
    }
  }
  const valid = remainder === 1;
  return {
    normalized,
    valid,
    countryCode: normalized.slice(0, 2),
    checkDigits: normalized.slice(2, 4),
    bban: normalized.slice(4),
    message: valid
      ? 'Valid IBAN format and checksum. This does not verify account ownership.'
      : 'IBAN checksum failed. Please check the number.',
  };
}

export function convertCurrency(amount: number, rate: number, feePercent: number) {
  if (amount <= 0 || rate <= 0 || feePercent < 0) throw new Error('Enter a positive amount, positive exchange rate, and non-negative fee.');
  const gross = amount * rate;
  const fee = gross * feePercent / 100;
  return {
    convertedAmount: roundMoney(gross - fee),
    grossAmount: roundMoney(gross),
    fee: roundMoney(fee),
    rate,
  };
}

export function parseDelimitedRows(input: string, delimiter: ',' | ';' | '\t') {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    const next = input[i + 1];
    if (char === '"' && inQuotes && next === '"') {
      cell += '"';
      i += 1;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === delimiter && !inQuotes) {
      row.push(cell.trim());
      cell = '';
    } else if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && next === '\n') i += 1;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += char;
    }
  }
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

export interface CsvMapping {
  date: number;
  description: number;
  debit: number;
  credit: number;
  balance: number;
}

export function formatBankStatementCsv(input: string, delimiter: ',' | ';' | '\t', mapping: CsvMapping) {
  const rows = parseDelimitedRows(input, delimiter);
  if (rows.length === 0) throw new Error('Paste valid CSV rows.');
  const dataRows = rows.length > 1 ? rows.slice(1) : rows;
  const formatted = dataRows.map(row => ({
    date: row[mapping.date] || '',
    description: row[mapping.description] || '',
    debit: toNumber(row[mapping.debit] || 0),
    credit: toNumber(row[mapping.credit] || 0),
    balance: toNumber(row[mapping.balance] || 0),
  })).filter(row => row.date || row.description || row.debit || row.credit);
  if (formatted.length === 0) throw new Error('No formatted transaction rows found. Check the column mapping.');
  const totalDebit = formatted.reduce((sum, row) => sum + row.debit, 0);
  const totalCredit = formatted.reduce((sum, row) => sum + row.credit, 0);
  const endingBalance = formatted[formatted.length - 1]?.balance || 0;
  return {
    rows: formatted,
    totalDebit: roundMoney(totalDebit),
    totalCredit: roundMoney(totalCredit),
    endingBalance: roundMoney(endingBalance),
  };
}

export function toCsv(rows: Array<Record<string, string | number>>) {
  if (!rows.length) return '';
  const headers = Object.keys(rows[0]);
  const esc = (value: string | number) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  return [headers.join(','), ...rows.map(row => headers.map(header => esc(row[header])).join(','))].join('\n');
}

export function calculateSavingsGoal(goalAmount: number, currentSavings: number, targetDate: string, annualRate: number) {
  const target = new Date(targetDate);
  const now = new Date();
  const months = Math.max(0, (target.getFullYear() - now.getFullYear()) * 12 + target.getMonth() - now.getMonth() + (target.getDate() >= now.getDate() ? 0 : -1));
  if (goalAmount <= 0 || currentSavings < 0 || !targetDate || Number.isNaN(target.getTime())) throw new Error('Enter a valid goal, current savings, and target date.');
  if (months <= 0) throw new Error('Target date must be in the future.');
  const remaining = Math.max(goalAmount - currentSavings, 0);
  const monthlyRate = annualRate / 12 / 100;
  const currentFutureValue = currentSavings * Math.pow(1 + monthlyRate, months);
  const monthlySaving = annualRate > 0 && monthlyRate > 0
    ? Math.max(0, (goalAmount - currentFutureValue) * monthlyRate / (Math.pow(1 + monthlyRate, months) - 1))
    : remaining / months;
  return {
    months,
    remaining: roundMoney(remaining),
    monthlySaving: roundMoney(monthlySaving),
    weeklySaving: roundMoney(monthlySaving * 12 / 52),
    progressPercent: roundMoney(Math.min((currentSavings / goalAmount) * 100, 100)),
  };
}

export function calculateCreditCardPayoff(balanceInput: number, annualRate: number, monthlyPayment: number) {
  if (balanceInput <= 0 || annualRate < 0 || monthlyPayment <= 0) throw new Error('Enter a positive balance, valid annual rate, and positive monthly payment.');
  let balance = balanceInput;
  const monthlyRate = annualRate / 12 / 100;
  const firstInterest = balance * monthlyRate;
  if (monthlyPayment <= firstInterest) {
    return {
      months: Infinity,
      totalInterest: 0,
      totalPaid: 0,
      warning: 'Monthly payment is too low to reduce the balance because it does not cover first month interest.',
    };
  }
  let months = 0;
  let totalInterest = 0;
  while (balance > 0 && months < 1200) {
    const interest = balance * monthlyRate;
    totalInterest += interest;
    balance = balance + interest - monthlyPayment;
    months += 1;
  }
  return {
    months,
    totalInterest: roundMoney(totalInterest),
    totalPaid: roundMoney(balanceInput + totalInterest),
    warning: '',
  };
}

export function calculateCreditCardInterest(balance: number, annualRate: number, days: number) {
  if (balance <= 0 || annualRate < 0 || days <= 0) throw new Error('Enter a positive balance, valid rate, and billing days.');
  const dailyRate = annualRate / 365 / 100;
  const interest = balance * dailyRate * days;
  return {
    dailyRate,
    interest: roundMoney(interest),
    totalDue: roundMoney(balance + interest),
  };
}

export interface DebtInput {
  name: string;
  balance: number;
  annualRate: number;
  minimumPayment: number;
}

export function planDebtRepayment(debtsInput: DebtInput[], strategy: 'avalanche' | 'snowball', extraPayment: number) {
  let debts = debtsInput
    .map((debt, index) => ({
      ...debt,
      name: debt.name.trim() || `Debt ${index + 1}`,
      balance: Math.max(0, debt.balance),
      annualRate: Math.max(0, debt.annualRate),
      minimumPayment: Math.max(0, debt.minimumPayment),
    }))
    .filter(debt => debt.balance > 0);
  if (!debts.length) throw new Error('Add at least one debt with a positive balance.');
  if (debts.some(debt => debt.minimumPayment <= 0)) throw new Error('Each debt needs a positive minimum payment.');
  const minimumTotal = debts.reduce((sum, debt) => sum + debt.minimumPayment, 0);
  let month = 0;
  let totalInterest = 0;
  const payoffOrder: string[] = [];
  const snapshots: Array<{ month: number; focus: string; totalBalance: number; payment: number }> = [];

  while (debts.length > 0 && month < 1200) {
    month += 1;
    debts = debts.map(debt => {
      const interest = debt.balance * (debt.annualRate / 12 / 100);
      totalInterest += interest;
      return { ...debt, balance: debt.balance + interest };
    });
    const sorted = [...debts].sort((a, b) => strategy === 'avalanche' ? b.annualRate - a.annualRate : a.balance - b.balance);
    const focusName = sorted[0].name;
    let availableExtra = extraPayment;
    debts = debts.map(debt => {
      const payment = debt.minimumPayment + (debt.name === focusName ? availableExtra : 0);
      return { ...debt, balance: debt.balance - payment };
    });
    const paid = debts.filter(debt => debt.balance <= 0);
    paid.forEach(debt => {
      if (!payoffOrder.includes(debt.name)) payoffOrder.push(debt.name);
      availableExtra += debt.minimumPayment;
    });
    debts = debts.filter(debt => debt.balance > 0);
    if (month <= 24 || month % 12 === 0 || debts.length === 0) {
      snapshots.push({
        month,
        focus: focusName,
        totalBalance: roundMoney(debts.reduce((sum, debt) => sum + Math.max(debt.balance, 0), 0)),
        payment: roundMoney(minimumTotal + extraPayment),
      });
    }
  }
  return {
    months: month,
    totalInterest: roundMoney(totalInterest),
    payoffOrder,
    snapshots,
    warning: month >= 1200 ? 'Plan exceeded 100 years. Increase monthly payment or review inputs.' : '',
  };
}

export function objectToText(title: string, values: KeyValueResult) {
  return [
    title,
    ...Object.entries(values).map(([key, value]) => `${key}: ${value ?? '-'}`),
  ].join('\n');
}
