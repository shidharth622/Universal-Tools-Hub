import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Landmark,
  Loader2,
  Plus,
  Printer,
  RefreshCcw,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  bankingDisclaimersData,
  bankingPaymentToolSpecs,
  upiHandlesData,
} from '../data/bankingPaymentData';
import { globalCurrencies, getCurrencyByCode } from '../data/currencies';
import { downloadBlobNow } from '../utils/download';
import {
  calculateBankCharges,
  calculateCompoundInterest,
  calculateCreditCardInterest,
  calculateCreditCardPayoff,
  calculateEMI,
  calculateFD,
  calculateLoanEligibility,
  calculateRD,
  calculateSIP,
  calculateSavingsGoal,
  calculateSimpleInterest,
  calculateSplitPayment,
  calculateTransferCharges,
  convertCurrency,
  formatBankStatementCsv,
  formatMoney,
  formatNumber,
  generateTransactionNotes,
  generateUpiPaymentLink,
  maskAccountNumber,
  objectToText,
  planDebtRepayment,
  toCsv,
  toNumber,
  validateIBAN,
  validateIFSC,
  validateUPI,
  buildReceiptHtml,
  buildReceiptText,
  type DebtInput,
  type ReceiptInput,
  type SplitPerson,
} from '../utils/bankingPayment';
import {
  findBankBranches,
  findIFSCCode,
  findMICRCode,
  findSwiftBic,
  getBankHolidays,
  hasBankHolidayApi,
  hasIFSCFinderApi,
  hasIFSCLookupApi,
  hasSwiftLookupApi,
  lookupIFSCDetails,
  MissingBankingApiError,
  type BankBranchDetails,
  type BankHolidayDetails,
  type SwiftBicDetails,
} from '../utils/bankingApi';

type FormState = Record<string, string>;

type Metric = {
  label: string;
  value: string;
  tone?: 'default' | 'good' | 'warn' | 'danger';
};

type ComputedResult = {
  title: string;
  summary: string;
  metrics: Metric[];
  details?: string[];
  text: string;
  csv?: string;
  html?: string;
  notices?: string[];
  link?: string;
};

type FieldConfig = {
  name: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'select' | 'textarea';
  placeholder?: string;
  options?: Array<{ label: string; value: string }>;
  min?: string;
  step?: string;
  helper?: string;
};

const paymentModes = ['UPI', 'bank transfer', 'cash', 'card', 'cheque', 'other'];
const transferTypes = ['NEFT', 'RTGS', 'IMPS'];
const frequencies = [
  { label: 'Yearly', value: '1' },
  { label: 'Half-yearly', value: '2' },
  { label: 'Quarterly', value: '4' },
  { label: 'Monthly', value: '12' },
  { label: 'Daily', value: '365' },
];
const currencyOptions = globalCurrencies
  .filter(currency => currency.enabled)
  .map(currency => ({ label: `${currency.code} - ${currency.name}`, value: currency.code }));

function storedGlobalCurrency() {
  try {
    const stored = JSON.parse(localStorage.getItem('uthub_global_locale_preferences') || '{}') as { currency?: string };
    return getCurrencyByCode(stored.currency || localStorage.getItem('currency') || 'USD').code;
  } catch {
    return 'USD';
  }
}

const defaultPeople: SplitPerson[] = [
  { name: 'Person 1', value: 0 },
  { name: 'Person 2', value: 0 },
];

const defaultDebts: DebtInput[] = [
  { name: 'Credit Card', balance: 0, annualRate: 36, minimumPayment: 0 },
  { name: 'Personal Loan', balance: 0, annualRate: 14, minimumPayment: 0 },
];

function today() {
  return new Date().toISOString().slice(0, 10);
}

function currentYear() {
  return String(new Date().getFullYear());
}

function defaultForm(toolId: string, selectedCurrency = storedGlobalCurrency()): FormState {
  const defaultCurrency = getCurrencyByCode(selectedCurrency).code;
  const common = { currency: defaultCurrency };
  switch (toolId) {
    case 'ifsc-code-finder':
      return { bank: '', state: '', city: '', branch: '' };
    case 'bank-details-from-ifsc':
    case 'ifsc-code-validator':
      return { ifsc: '' };
    case 'bank-branch-finder':
      return { bank: '', state: '', city: '', branch: '' };
    case 'micr-code-finder':
      return { ifsc: '', bank: '', state: '', city: '', branch: '' };
    case 'upi-id-validator':
      return { upiId: '' };
    case 'upi-payment-link-generator':
    case 'upi-qr-code-generator':
      return { ...common, upiId: '', payeeName: '', amount: '', note: '', transactionRef: '' };
    case 'emi-calculator':
      return { ...common, loanAmount: '', rate: '', tenure: '', tenureType: 'years' };
    case 'loan-eligibility-calculator':
      return { ...common, monthlyIncome: '', existingEmi: '0', rate: '', tenureYears: '', ratio: '50' };
    case 'simple-interest-calculator':
      return { ...common, principal: '', rate: '', time: '', timeUnit: 'years' };
    case 'compound-interest-calculator':
      return { ...common, principal: '', rate: '', years: '', frequency: '4' };
    case 'fd-calculator':
      return { ...common, deposit: '', rate: '', tenure: '', tenureType: 'years', frequency: '4' };
    case 'rd-calculator':
      return { ...common, monthlyDeposit: '', rate: '', tenureMonths: '' };
    case 'sip-calculator':
      return { ...common, monthlyInvestment: '', annualReturn: '', years: '' };
    case 'bank-charges-calculator':
      return { ...common, amount: '', chargeType: 'percentage plus fixed', percentage: '', fixed: '', tax: '18' };
    case 'neft-rtgs-imps-charges-calculator':
      return { ...common, transferType: 'NEFT', amount: '', baseCharge: '', tax: '18' };
    case 'payment-receipt-generator':
      return {
        ...common,
        receiptNumber: '',
        payerName: '',
        receiverName: '',
        amount: '',
        paymentMode: 'UPI',
        transactionId: '',
        paymentDate: today(),
        purpose: '',
      };
    case 'transaction-note-generator':
      return { ...common, purpose: 'rent', customPurpose: '', payer: '', receiver: '', dateOrMonth: '', amount: '', tone: 'professional' };
    case 'split-payment-calculator':
      return { ...common, total: '', splitType: 'equal' };
    case 'account-number-masker':
      return { accountNumber: '', visibleDigits: '4', customVisible: '', maskChar: 'X' };
    case 'iban-validator':
      return { iban: '' };
    case 'swift-bic-code-finder':
      return { bank: '', country: '', city: '', branch: '' };
    case 'bank-holiday-checker':
      return { country: 'IN', region: '', year: currentYear() };
    case 'currency-converter':
      return { amount: '', fromCurrency: defaultCurrency, toCurrency: defaultCurrency === 'USD' ? 'EUR' : 'USD', exchangeRate: '', feePercent: '0' };
    case 'bank-statement-csv-formatter':
      return { csvText: '', delimiter: ',', dateColumn: '0', descriptionColumn: '1', debitColumn: '2', creditColumn: '3', balanceColumn: '4' };
    case 'savings-goal-calculator':
      return { ...common, goalAmount: '', currentSavings: '0', targetDate: '', rate: '0' };
    case 'credit-card-payoff-calculator':
      return { ...common, balance: '', rate: '', monthlyPayment: '' };
    case 'credit-card-interest-calculator':
      return { ...common, balance: '', rate: '', days: '30' };
    case 'debt-repayment-calculator':
      return { ...common, strategy: 'avalanche', extraPayment: '0' };
    default:
      return common;
  }
}

function hasRequired(form: FormState, keys: string[]) {
  return keys.every(key => String(form[key] ?? '').trim().length > 0);
}

function fileSlug(input: string) {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'banking-tool';
}

async function copyToClipboard(text: string) {
  if (!text.trim()) throw new Error('Nothing to copy yet.');
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', 'true');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  if (!ok) throw new Error('Clipboard copy failed.');
}

function downloadText(filename: string, text: string, type = 'text/plain') {
  if (!text.trim()) throw new Error('Nothing to download yet.');
  downloadBlobNow(new Blob([text], { type: `${type};charset=utf-8` }), filename);
}

function printHtml(html: string) {
  if (!html.trim()) throw new Error('Nothing to print yet.');
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    throw new Error('Print preview could not be opened.');
  }
  doc.open();
  doc.write(html);
  doc.close();
  iframe.onload = () => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => document.body.removeChild(iframe), 1000);
  };
}

function buildSuperAdminApiDemoResult(spec: typeof bankingPaymentToolSpecs[number], form: FormState, apiEnv: string): ComputedResult {
  const entered = Object.entries(form)
    .filter(([, value]) => String(value ?? '').trim())
    .map(([key, value]) => `${key}: ${value}`);
  const text = [
    `${spec.name} - Super Admin API Test Preview`,
    '',
    'This is not live bank/provider data.',
    'It is a UI-only preview generated because super admin test bypass is active and the API endpoint is not configured.',
    '',
    `Expected endpoint: ${apiEnv}`,
    `Inputs: ${entered.join(', ') || 'No input values entered'}`,
    '',
    'Expected real-result UI areas:',
    '- status/source metric',
    '- result details section',
    '- copy/download/export buttons',
    '- setup/error messaging',
  ].join('\n');

  return {
    title: `${spec.name} test preview`,
    summary: 'Super admin test bypass generated this preview so the result UI can be tested without API keys.',
    metrics: [
      { label: 'Mode', value: 'Super admin test', tone: 'warn' },
      { label: 'API status', value: 'Bypassed for UI test', tone: 'warn' },
      { label: 'Real data', value: 'No', tone: 'danger' },
    ],
    details: [
      `Tool: ${spec.name}`,
      `Expected endpoint: ${apiEnv}`,
      ...(entered.length ? entered : ['Input summary: no values entered']),
    ],
    text,
    csv: toCsv([{ mode: 'super_admin_test', tool: spec.id, endpoint: apiEnv, real_data: 'no' }]),
    notices: ['Demo only. Configure the real backend/API before showing real banking, branch, MICR, SWIFT, or holiday data to users.'],
  };
}

function normalizeBankDetails(item: BankBranchDetails) {
  return {
    IFSC: String(item.ifsc || item.IFSC || ''),
    Bank: String(item.bankName || item.bank || ''),
    Branch: String(item.branchName || item.branch || ''),
    MICR: String(item.micr || item.MICR || ''),
    Address: String(item.address || ''),
    City: String(item.city || ''),
    District: String(item.district || ''),
    State: String(item.state || ''),
    Contact: String(item.contact || ''),
    NEFT: item.neft === undefined ? '' : String(Boolean(item.neft)),
    RTGS: item.rtgs === undefined ? '' : String(Boolean(item.rtgs)),
    IMPS: item.imps === undefined ? '' : String(Boolean(item.imps)),
    UPI: item.upi === undefined ? '' : String(Boolean(item.upi)),
  };
}

function normalizeSwift(item: SwiftBicDetails) {
  return {
    'SWIFT/BIC': String(item.swift || item.bic || ''),
    Bank: String(item.bankName || item.bank || ''),
    Branch: String(item.branch || ''),
    Country: String(item.country || ''),
    City: String(item.city || ''),
  };
}

function normalizeHoliday(item: BankHolidayDetails) {
  return {
    Name: String(item.name || ''),
    Date: String(item.date || ''),
    Day: String(item.day || ''),
    Region: String(item.region || ''),
    Type: String(item.type || ''),
  };
}

function resultFromObject(title: string, summary: string, values: Record<string, string | number | boolean | null | undefined>, notices?: string[]): ComputedResult {
  return {
    title,
    summary,
    metrics: Object.entries(values).slice(0, 4).map(([label, value]) => ({ label, value: String(value ?? '-') })),
    details: Object.entries(values).slice(4).map(([label, value]) => `${label}: ${value || '-'}`),
    text: objectToText(title, values),
    notices,
  };
}

function calculateLocalResult(toolId: string, form: FormState, people: SplitPerson[], debts: DebtInput[]): ComputedResult | null {
  switch (toolId) {
    case 'ifsc-code-validator': {
      if (!hasRequired(form, ['ifsc'])) return null;
      const result = validateIFSC(form.ifsc);
      return {
        title: result.valid ? 'Valid IFSC format' : 'Invalid IFSC format',
        summary: result.message,
        metrics: [
          { label: 'Normalized IFSC', value: result.normalized || '-', tone: result.valid ? 'good' : 'danger' },
          { label: 'Bank code', value: result.bankCode || '-' },
          { label: 'Branch code', value: result.branchCode || '-' },
          { label: 'Verification', value: 'Format only', tone: 'warn' },
        ],
        details: ['This validates format only. It does not verify branch existence.'],
        text: objectToText('IFSC validation result', result),
        notices: [bankingDisclaimersData.apiRequired],
      };
    }
    case 'upi-id-validator': {
      if (!hasRequired(form, ['upiId'])) return null;
      const result = validateUPI(form.upiId);
      return {
        title: result.valid ? 'Valid UPI format' : 'Invalid UPI format',
        summary: result.message,
        metrics: [
          { label: 'Normalized UPI', value: result.normalized || '-', tone: result.valid ? 'good' : 'danger' },
          { label: 'Username', value: result.username || '-' },
          { label: 'UPI handle', value: result.handle || '-' },
          { label: 'Verification', value: 'Format only', tone: 'warn' },
        ],
        details: [`Common example handles: ${upiHandlesData.join(', ')}. This list is for examples only and is not verification.`],
        text: objectToText('UPI validation result', result),
        notices: [bankingDisclaimersData.upi],
      };
    }
    case 'upi-payment-link-generator':
    case 'upi-qr-code-generator': {
      if (!hasRequired(form, ['upiId', 'payeeName'])) return null;
      const upi = validateUPI(form.upiId);
      if (!upi.valid) throw new Error('Please enter a valid UPI ID.');
      const amount = toNumber(form.amount);
      if (form.amount && amount <= 0) throw new Error('Amount must be greater than 0.');
      const link = generateUpiPaymentLink({
        upiId: form.upiId,
        payeeName: form.payeeName,
        amount: amount > 0 ? amount : undefined,
        note: form.note,
        currency: form.currency || 'INR',
        transactionRef: form.transactionRef,
      });
      const title = toolId === 'upi-qr-code-generator' ? 'UPI QR payload ready' : 'UPI payment link ready';
      return {
        title,
        summary: 'This creates a UPI deep link only. It does not process payment or confirm success.',
        metrics: [
          { label: 'UPI ID', value: upi.normalized },
          { label: 'Payee', value: form.payeeName.trim() },
          { label: 'Amount', value: amount > 0 ? formatMoney(amount, form.currency || 'INR') : 'Not fixed' },
          { label: 'Currency', value: form.currency || 'INR' },
        ],
        details: [
          link,
          toolId === 'upi-qr-code-generator'
            ? 'QR image rendering needs a real QR library/component. This page intentionally does not fake a QR image or send banking payment data to an unconfigured service.'
            : 'Open this link on a UPI-enabled device to start a payment screen.',
        ],
        link,
        text: `UPI Payment Link\n${link}\n\nThis link does not process payment or verify success.`,
        notices: [bankingDisclaimersData.upi, bankingDisclaimersData.payment],
      };
    }
    case 'emi-calculator': {
      if (!hasRequired(form, ['loanAmount', 'rate', 'tenure'])) return null;
      const result = calculateEMI(toNumber(form.loanAmount), toNumber(form.rate), toNumber(form.tenure), form.tenureType === 'months' ? 'months' : 'years');
      return resultFromObject('EMI calculation result', 'Standard EMI formula: P x r x (1+r)^n / ((1+r)^n - 1).', {
        'Monthly EMI': formatMoney(result.emi, form.currency),
        'Total interest': formatMoney(result.totalInterest, form.currency),
        'Total payment': formatMoney(result.totalPayment, form.currency),
        Principal: formatMoney(result.principal, form.currency),
        Tenure: `${result.months} months`,
      }, [bankingDisclaimersData.estimates]);
    }
    case 'loan-eligibility-calculator': {
      if (!hasRequired(form, ['monthlyIncome', 'rate', 'tenureYears', 'ratio'])) return null;
      const result = calculateLoanEligibility(toNumber(form.monthlyIncome), toNumber(form.existingEmi), toNumber(form.rate), toNumber(form.tenureYears), toNumber(form.ratio));
      return resultFromObject('Loan eligibility estimate', 'Reverse EMI formula estimates principal supported by available EMI capacity.', {
        'Estimated eligible EMI': formatMoney(result.availableEmi, form.currency),
        'Estimated loan amount': formatMoney(result.eligibleAmount, form.currency),
        Tenure: `${result.months} months`,
        Warning: result.warning || 'No warning',
        Disclaimer: 'Actual eligibility depends on bank policy, credit score, documents, and income stability.',
      }, [bankingDisclaimersData.estimates]);
    }
    case 'simple-interest-calculator': {
      if (!hasRequired(form, ['principal', 'rate', 'time'])) return null;
      const result = calculateSimpleInterest(toNumber(form.principal), toNumber(form.rate), toNumber(form.time), form.timeUnit === 'months' ? 'months' : 'years');
      return resultFromObject('Simple interest result', 'Formula: SI = principal x rate x time / 100.', {
        'Simple interest': formatMoney(result.interest, form.currency),
        'Total amount': formatMoney(result.total, form.currency),
        Principal: formatMoney(result.principal, form.currency),
        Time: `${formatNumber(result.years)} years`,
      }, [bankingDisclaimersData.estimates]);
    }
    case 'compound-interest-calculator': {
      if (!hasRequired(form, ['principal', 'rate', 'years', 'frequency'])) return null;
      const result = calculateCompoundInterest(toNumber(form.principal), toNumber(form.rate), toNumber(form.years), toNumber(form.frequency));
      return resultFromObject('Compound interest result', 'Formula: A = P x (1 + r/n)^(n x t).', {
        'Maturity amount': formatMoney(result.amount, form.currency),
        'Compound interest': formatMoney(result.interest, form.currency),
        Principal: formatMoney(result.principal, form.currency),
        'Effective return': `${result.effectiveReturn}%`,
      }, [bankingDisclaimersData.estimates]);
    }
    case 'fd-calculator': {
      if (!hasRequired(form, ['deposit', 'rate', 'tenure', 'frequency'])) return null;
      const result = calculateFD(toNumber(form.deposit), toNumber(form.rate), toNumber(form.tenure), form.tenureType === 'months' ? 'months' : 'years', toNumber(form.frequency));
      return resultFromObject('FD maturity estimate', 'Uses compound interest for the selected compounding frequency.', {
        'Maturity amount': formatMoney(result.amount, form.currency),
        'Interest earned': formatMoney(result.interest, form.currency),
        'Effective return': `${result.effectiveReturn}%`,
        Tenure: `${formatNumber(result.years)} years`,
        Disclaimer: 'Actual FD returns depend on bank rules and TDS/tax.',
      }, [bankingDisclaimersData.estimates]);
    }
    case 'rd-calculator': {
      if (!hasRequired(form, ['monthlyDeposit', 'rate', 'tenureMonths'])) return null;
      const result = calculateRD(toNumber(form.monthlyDeposit), toNumber(form.rate), toNumber(form.tenureMonths));
      return resultFromObject('RD maturity estimate', 'Each monthly deposit is compounded for the remaining months.', {
        'Total deposited': formatMoney(result.totalDeposited, form.currency),
        'Interest earned': formatMoney(result.interest, form.currency),
        'Maturity amount': formatMoney(result.maturity, form.currency),
      }, [bankingDisclaimersData.estimates]);
    }
    case 'sip-calculator': {
      if (!hasRequired(form, ['monthlyInvestment', 'annualReturn', 'years'])) return null;
      const result = calculateSIP(toNumber(form.monthlyInvestment), toNumber(form.annualReturn), toNumber(form.years));
      return resultFromObject('SIP future value estimate', 'Future value uses monthly compounding for regular monthly investment.', {
        'Invested amount': formatMoney(result.invested, form.currency),
        'Estimated returns': formatMoney(result.returns, form.currency),
        'Future value': formatMoney(result.futureValue, form.currency),
        Duration: `${result.months} months`,
        Disclaimer: 'Market returns are not guaranteed.',
      }, [bankingDisclaimersData.estimates]);
    }
    case 'bank-charges-calculator': {
      if (!hasRequired(form, ['amount'])) return null;
      const result = calculateBankCharges(toNumber(form.amount), form.chargeType as 'percentage' | 'fixed' | 'percentage plus fixed', toNumber(form.percentage), toNumber(form.fixed), toNumber(form.tax));
      return resultFromObject('Bank charges estimate', 'Charges are calculated from user-entered rates. Banks may charge differently.', {
        'Base charge': formatMoney(result.baseCharge, form.currency),
        'GST/tax': formatMoney(result.tax, form.currency),
        'Total charge': formatMoney(result.totalCharge, form.currency),
        'Net amount': formatMoney(result.netAmount, form.currency),
      }, [bankingDisclaimersData.estimates]);
    }
    case 'neft-rtgs-imps-charges-calculator': {
      if (!hasRequired(form, ['amount', 'baseCharge'])) return null;
      const result = calculateTransferCharges(toNumber(form.amount), toNumber(form.baseCharge), toNumber(form.tax));
      return resultFromObject(`${form.transferType} charges estimate`, 'Uses user-entered base charge and tax. Verify current fees with your bank.', {
        'Transfer amount': formatMoney(result.transferAmount, form.currency),
        'Estimated charge': formatMoney(result.baseCharge, form.currency),
        'GST/tax': formatMoney(result.tax, form.currency),
        'Total debit amount': formatMoney(result.totalDebit, form.currency),
      }, ['Charges vary by bank and account type. Verify with your bank.']);
    }
    case 'payment-receipt-generator': {
      if (!hasRequired(form, ['payerName', 'receiverName', 'amount', 'paymentDate'])) return null;
      const amount = toNumber(form.amount);
      if (amount <= 0) throw new Error('Amount must be greater than 0.');
      const input: ReceiptInput = {
        receiptNumber: form.receiptNumber,
        payerName: form.payerName,
        receiverName: form.receiverName,
        amount,
        paymentMode: form.paymentMode,
        transactionId: form.transactionId,
        paymentDate: form.paymentDate,
        purpose: form.purpose,
        currency: form.currency,
      };
      return {
        title: 'Payment receipt preview',
        summary: 'This receipt is generated from user-entered details and does not verify payment.',
        metrics: [
          { label: 'Amount', value: formatMoney(amount, form.currency), tone: 'good' },
          { label: 'Payer', value: form.payerName },
          { label: 'Receiver', value: form.receiverName },
          { label: 'Mode', value: form.paymentMode },
        ],
        details: [form.purpose ? `Purpose: ${form.purpose}` : 'Purpose: Not provided', form.transactionId ? `Transaction ID: ${form.transactionId}` : 'Transaction ID: Not provided'],
        text: buildReceiptText(input),
        html: buildReceiptHtml(input),
        notices: [bankingDisclaimersData.payment],
      };
    }
    case 'transaction-note-generator': {
      if (!hasRequired(form, ['purpose'])) return null;
      const notes = generateTransactionNotes({
        purpose: form.purpose,
        customPurpose: form.customPurpose,
        payer: form.payer,
        receiver: form.receiver,
        dateOrMonth: form.dateOrMonth,
        amount: toNumber(form.amount),
        currency: form.currency,
        tone: form.tone as 'short' | 'professional' | 'simple',
      });
      return resultFromObject('Transaction notes', 'Use concise, clear remarks for UPI, bank transfer, and receipts.', {
        'Payment note': notes.note,
        'UPI note version': notes.upiNote,
        'Bank transfer remark': notes.bankRemark,
        'Receipt note': notes.receiptNote,
      });
    }
    case 'split-payment-calculator': {
      if (!hasRequired(form, ['total'])) return null;
      const result = calculateSplitPayment(toNumber(form.total), people, form.splitType as 'equal' | 'percentage' | 'custom amount');
      const csv = toCsv(result.rows.map(row => ({ name: row.name, amount: row.amount })));
      return {
        title: 'Split payment result',
        summary: 'Split calculation is based on user-entered people, percentages, or custom amounts.',
        metrics: [
          { label: 'Total amount', value: formatMoney(toNumber(form.total), form.currency) },
          { label: 'Assigned', value: formatMoney(result.assigned, form.currency), tone: Math.abs(result.remaining) < 0.01 ? 'good' : 'warn' },
          { label: 'Remaining', value: formatMoney(result.remaining, form.currency), tone: Math.abs(result.remaining) < 0.01 ? 'good' : 'warn' },
          { label: 'People', value: String(result.rows.length) },
        ],
        details: result.rows.map(row => `${row.name}: ${formatMoney(row.amount, form.currency)}`),
        text: [`Split Payment Summary`, ...result.rows.map(row => `${row.name}: ${formatMoney(row.amount, form.currency)}`), `Remaining: ${formatMoney(result.remaining, form.currency)}`].join('\n'),
        csv,
      };
    }
    case 'account-number-masker': {
      if (!hasRequired(form, ['accountNumber'])) return null;
      const visible = form.visibleDigits === 'custom' ? toNumber(form.customVisible) : toNumber(form.visibleDigits);
      const masked = maskAccountNumber(form.accountNumber, visible, form.maskChar || 'X');
      return resultFromObject('Masked account number', 'Only the selected ending digits remain visible. Full account number is not stored.', {
        'Masked account number': masked,
        'Visible ending digits': visible,
        'Mask character': form.maskChar || 'X',
      }, [bankingDisclaimersData.localProcessing]);
    }
    case 'iban-validator': {
      if (!hasRequired(form, ['iban'])) return null;
      const result = validateIBAN(form.iban);
      return {
        title: result.valid ? 'Valid IBAN checksum' : 'Invalid IBAN',
        summary: result.message,
        metrics: [
          { label: 'Normalized IBAN', value: result.normalized || '-', tone: result.valid ? 'good' : 'danger' },
          { label: 'Country code', value: result.countryCode || '-' },
          { label: 'Check digits', value: result.checkDigits || '-' },
          { label: 'BBAN', value: result.bban || '-' },
        ],
        details: ['This validates format/checksum only, not bank account ownership.'],
        text: objectToText('IBAN validation result', result),
      };
    }
    case 'currency-converter': {
      if (!hasRequired(form, ['amount', 'exchangeRate'])) return null;
      const result = convertCurrency(toNumber(form.amount), toNumber(form.exchangeRate), toNumber(form.feePercent));
      return resultFromObject('Currency conversion result', 'Manual rates are user-entered. Live exchange rates require API integration.', {
        'Converted amount': formatMoney(result.convertedAmount, form.toCurrency),
        'Gross amount': formatMoney(result.grossAmount, form.toCurrency),
        'Fee/markup': formatMoney(result.fee, form.toCurrency),
        'Exchange rate used': `1 ${form.fromCurrency} = ${result.rate} ${form.toCurrency}`,
      }, ['Live exchange rates require API. Manual rates are user-entered.']);
    }
    case 'bank-statement-csv-formatter': {
      if (!hasRequired(form, ['csvText'])) return null;
      const delimiter = form.delimiter === 'tab' ? '\t' : form.delimiter === ';' ? ';' : ',';
      const result = formatBankStatementCsv(form.csvText, delimiter as ',' | ';' | '\t', {
        date: toNumber(form.dateColumn),
        description: toNumber(form.descriptionColumn),
        debit: toNumber(form.debitColumn),
        credit: toNumber(form.creditColumn),
        balance: toNumber(form.balanceColumn),
      });
      const csv = toCsv(result.rows);
      return {
        title: 'Formatted bank statement',
        summary: 'CSV is parsed locally in your browser. Do not paste sensitive details unless you trust this device.',
        metrics: [
          { label: 'Rows', value: String(result.rows.length) },
          { label: 'Total debit', value: formatNumber(result.totalDebit) },
          { label: 'Total credit', value: formatNumber(result.totalCredit) },
          { label: 'Ending balance', value: formatNumber(result.endingBalance) },
        ],
        details: result.rows.slice(0, 8).map(row => `${row.date} | ${row.description} | Debit ${row.debit} | Credit ${row.credit} | Balance ${row.balance}`),
        text: csv,
        csv,
        notices: ['Data is processed in browser only. Do not paste sensitive details unless you trust this device.'],
      };
    }
    case 'savings-goal-calculator': {
      if (!hasRequired(form, ['goalAmount', 'targetDate'])) return null;
      const result = calculateSavingsGoal(toNumber(form.goalAmount), toNumber(form.currentSavings), form.targetDate, toNumber(form.rate));
      return resultFromObject('Savings goal result', 'Monthly saving is estimated from target date and optional interest rate.', {
        'Required monthly saving': formatMoney(result.monthlySaving, form.currency),
        'Weekly saving': formatMoney(result.weeklySaving, form.currency),
        'Savings gap': formatMoney(result.remaining, form.currency),
        'Goal progress': `${result.progressPercent}%`,
        'Months left': result.months,
      }, [bankingDisclaimersData.estimates]);
    }
    case 'credit-card-payoff-calculator': {
      if (!hasRequired(form, ['balance', 'rate', 'monthlyPayment'])) return null;
      const result = calculateCreditCardPayoff(toNumber(form.balance), toNumber(form.rate), toNumber(form.monthlyPayment));
      return resultFromObject('Credit card payoff result', 'Loops month by month with interest, then subtracts your payment.', {
        'Months to payoff': Number.isFinite(result.months) ? result.months : 'Not reducing',
        'Total interest paid': formatMoney(result.totalInterest, form.currency),
        'Total amount paid': formatMoney(result.totalPaid, form.currency),
        Warning: result.warning || 'No warning',
      }, [bankingDisclaimersData.estimates]);
    }
    case 'credit-card-interest-calculator': {
      if (!hasRequired(form, ['balance', 'rate', 'days'])) return null;
      const result = calculateCreditCardInterest(toNumber(form.balance), toNumber(form.rate), toNumber(form.days));
      return resultFromObject('Credit card interest estimate', 'Formula: balance x daily rate x billing-cycle days.', {
        'Estimated interest': formatMoney(result.interest, form.currency),
        'Total due estimate': formatMoney(result.totalDue, form.currency),
        'Daily rate': `${formatNumber(result.dailyRate * 100, 6)}%`,
        Disclaimer: 'Actual card interest depends on bank billing rules.',
      }, [bankingDisclaimersData.estimates]);
    }
    case 'debt-repayment-calculator': {
      const activeDebts = debts.filter(debt => debt.balance > 0);
      if (!activeDebts.length) return null;
      const result = planDebtRepayment(activeDebts, form.strategy === 'snowball' ? 'snowball' : 'avalanche', toNumber(form.extraPayment));
      const csv = toCsv(result.snapshots.map(row => ({ month: row.month, focus: row.focus, totalBalance: row.totalBalance, payment: row.payment })));
      return {
        title: 'Debt repayment plan',
        summary: form.strategy === 'snowball' ? 'Snowball prioritizes smallest balance first.' : 'Avalanche prioritizes highest interest rate first.',
        metrics: [
          { label: 'Estimated payoff time', value: `${result.months} months` },
          { label: 'Total interest notes', value: formatMoney(result.totalInterest, form.currency) },
          { label: 'Payoff order', value: result.payoffOrder.join(' -> ') || '-' },
          { label: 'Strategy', value: form.strategy },
        ],
        details: [...result.snapshots.slice(0, 10).map(row => `Month ${row.month}: focus ${row.focus}, balance ${formatMoney(row.totalBalance, form.currency)}`), result.warning].filter(Boolean),
        text: [`Debt Repayment Plan`, `Strategy: ${form.strategy}`, `Payoff time: ${result.months} months`, `Interest notes: ${formatMoney(result.totalInterest, form.currency)}`, `Order: ${result.payoffOrder.join(' -> ')}`].join('\n'),
        csv,
        notices: [bankingDisclaimersData.estimates],
      };
    }
    default:
      return null;
  }
}

function fieldsForTool(toolId: string): FieldConfig[] {
  const money = (name: string, label: string, placeholder = '0'): FieldConfig => ({ name, label, type: 'number', min: '0', step: '0.01', placeholder });
  const rate = (name = 'rate', label = 'Annual interest rate %'): FieldConfig => ({ name, label, type: 'number', min: '0', step: '0.01', placeholder: '8.5' });
  const currency: FieldConfig = { name: 'currency', label: 'Currency', type: 'select', options: currencyOptions };
  switch (toolId) {
    case 'ifsc-code-finder':
      return [
        { name: 'bank', label: 'Bank name', placeholder: 'State Bank of India' },
        { name: 'state', label: 'State', placeholder: 'Gujarat' },
        { name: 'city', label: 'City/District', placeholder: 'Ahmedabad' },
        { name: 'branch', label: 'Branch name', placeholder: 'Main branch' },
      ];
    case 'bank-details-from-ifsc':
    case 'ifsc-code-validator':
      return [{ name: 'ifsc', label: 'IFSC code', placeholder: 'ABCD0123456', helper: 'Format only unless an API is connected.' }];
    case 'bank-branch-finder':
      return [
        { name: 'bank', label: 'Bank name', placeholder: 'Bank name' },
        { name: 'state', label: 'State', placeholder: 'State' },
        { name: 'city', label: 'City', placeholder: 'City' },
        { name: 'branch', label: 'Branch keyword (optional)', placeholder: 'Branch keyword' },
      ];
    case 'micr-code-finder':
      return [
        { name: 'ifsc', label: 'IFSC code (optional)', placeholder: 'ABCD0123456' },
        { name: 'bank', label: 'Bank name', placeholder: 'Bank name' },
        { name: 'state', label: 'State', placeholder: 'State' },
        { name: 'city', label: 'City', placeholder: 'City' },
        { name: 'branch', label: 'Branch name', placeholder: 'Branch' },
      ];
    case 'upi-id-validator':
      return [{ name: 'upiId', label: 'UPI ID', placeholder: 'name@upi' }];
    case 'upi-payment-link-generator':
    case 'upi-qr-code-generator':
      return [
        { name: 'upiId', label: 'UPI ID', placeholder: 'name@upi' },
        { name: 'payeeName', label: 'Payee name', placeholder: 'Business or person name' },
        money('amount', 'Amount (optional)'),
        currency,
        { name: 'note', label: 'Transaction note (optional)', placeholder: 'Invoice 1024' },
        { name: 'transactionRef', label: 'Transaction reference (optional)', placeholder: 'INV-1024' },
      ];
    case 'emi-calculator':
      return [money('loanAmount', 'Loan amount'), rate(), { name: 'tenure', label: 'Loan tenure', type: 'number', min: '0', step: '1' }, { name: 'tenureType', label: 'Tenure type', type: 'select', options: [{ label: 'Years', value: 'years' }, { label: 'Months', value: 'months' }] }, currency];
    case 'loan-eligibility-calculator':
      return [money('monthlyIncome', 'Monthly income'), money('existingEmi', 'Existing EMI'), rate(), { name: 'tenureYears', label: 'Loan tenure years', type: 'number', min: '0', step: '1' }, { name: 'ratio', label: 'EMI-to-income ratio %', type: 'number', min: '0', step: '1' }, currency];
    case 'simple-interest-calculator':
      return [money('principal', 'Principal'), rate(), { name: 'time', label: 'Time', type: 'number', min: '0', step: '0.1' }, { name: 'timeUnit', label: 'Time unit', type: 'select', options: [{ label: 'Years', value: 'years' }, { label: 'Months', value: 'months' }] }, currency];
    case 'compound-interest-calculator':
      return [money('principal', 'Principal'), rate(), { name: 'years', label: 'Time years', type: 'number', min: '0', step: '0.1' }, { name: 'frequency', label: 'Compounding frequency', type: 'select', options: frequencies }, currency];
    case 'fd-calculator':
      return [money('deposit', 'Deposit amount'), rate(), { name: 'tenure', label: 'Tenure', type: 'number', min: '0', step: '0.1' }, { name: 'tenureType', label: 'Tenure type', type: 'select', options: [{ label: 'Years', value: 'years' }, { label: 'Months', value: 'months' }] }, { name: 'frequency', label: 'Compounding', type: 'select', options: frequencies.filter(f => f.value !== '365') }, currency];
    case 'rd-calculator':
      return [money('monthlyDeposit', 'Monthly deposit'), rate(), { name: 'tenureMonths', label: 'Tenure months', type: 'number', min: '1', step: '1' }, currency];
    case 'sip-calculator':
      return [money('monthlyInvestment', 'Monthly investment'), { name: 'annualReturn', label: 'Expected annual return %', type: 'number', min: '0', step: '0.01' }, { name: 'years', label: 'Investment duration years', type: 'number', min: '0', step: '1' }, currency];
    case 'bank-charges-calculator':
      return [money('amount', 'Transaction amount'), { name: 'chargeType', label: 'Charge type', type: 'select', options: ['percentage', 'fixed', 'percentage plus fixed'].map(v => ({ label: v, value: v })) }, { name: 'percentage', label: 'Percentage charge %', type: 'number', min: '0', step: '0.01' }, money('fixed', 'Fixed charge'), { name: 'tax', label: 'GST/tax %', type: 'number', min: '0', step: '0.01' }, currency];
    case 'neft-rtgs-imps-charges-calculator':
      return [{ name: 'transferType', label: 'Transfer type', type: 'select', options: transferTypes.map(v => ({ label: v, value: v })) }, money('amount', 'Transfer amount'), money('baseCharge', 'Base charge'), { name: 'tax', label: 'GST/tax %', type: 'number', min: '0', step: '0.01' }, currency];
    case 'payment-receipt-generator':
      return [
        { name: 'receiptNumber', label: 'Receipt number', placeholder: 'REC-001' },
        { name: 'payerName', label: 'Payer name', placeholder: 'Customer name' },
        { name: 'receiverName', label: 'Receiver name/business', placeholder: 'Business name' },
        money('amount', 'Amount'),
        { name: 'paymentMode', label: 'Payment mode', type: 'select', options: paymentModes.map(v => ({ label: v, value: v })) },
        { name: 'transactionId', label: 'Transaction ID (optional)', placeholder: 'User-entered reference' },
        { name: 'paymentDate', label: 'Payment date', type: 'date' },
        { name: 'purpose', label: 'Purpose/note', type: 'textarea', placeholder: 'Payment purpose' },
        currency,
      ];
    case 'transaction-note-generator':
      return [
        { name: 'purpose', label: 'Payment purpose', type: 'select', options: ['rent', 'invoice', 'salary', 'refund', 'loan repayment', 'gift', 'shopping', 'service fee', 'custom'].map(v => ({ label: v, value: v })) },
        { name: 'customPurpose', label: 'Custom purpose', placeholder: 'Optional custom purpose' },
        { name: 'payer', label: 'Payer (optional)', placeholder: 'Payer' },
        { name: 'receiver', label: 'Receiver (optional)', placeholder: 'Receiver' },
        { name: 'dateOrMonth', label: 'Month/date (optional)', placeholder: 'May 2026' },
        money('amount', 'Amount (optional)'),
        { name: 'tone', label: 'Tone', type: 'select', options: ['short', 'professional', 'simple'].map(v => ({ label: v, value: v })) },
        currency,
      ];
    case 'account-number-masker':
      return [
        { name: 'accountNumber', label: 'Account number', placeholder: 'Enter account number to mask' },
        { name: 'visibleDigits', label: 'Visible ending digits', type: 'select', options: [{ label: 'Last 4', value: '4' }, { label: 'Last 6', value: '6' }, { label: 'Custom', value: 'custom' }] },
        { name: 'customVisible', label: 'Custom visible digits', type: 'number', min: '0', step: '1' },
        { name: 'maskChar', label: 'Mask character', type: 'select', options: ['X', '*', '•'].map(v => ({ label: v, value: v })) },
      ];
    case 'iban-validator':
      return [{ name: 'iban', label: 'IBAN', placeholder: 'GB82 WEST 1234 5698 7654 32' }];
    case 'swift-bic-code-finder':
      return [{ name: 'bank', label: 'Bank name', placeholder: 'Bank name' }, { name: 'country', label: 'Country', placeholder: 'Country' }, { name: 'city', label: 'City', placeholder: 'City' }, { name: 'branch', label: 'Branch (optional)', placeholder: 'Branch' }];
    case 'bank-holiday-checker':
      return [{ name: 'country', label: 'Country', placeholder: 'IN' }, { name: 'region', label: 'State/region', placeholder: 'Gujarat' }, { name: 'year', label: 'Year', type: 'number', min: '2000', step: '1' }];
    case 'currency-converter':
      return [money('amount', 'Amount'), { name: 'fromCurrency', label: 'From currency', type: 'select', options: currencyOptions }, { name: 'toCurrency', label: 'To currency', type: 'select', options: currencyOptions }, { name: 'exchangeRate', label: 'Manual exchange rate', type: 'number', min: '0', step: '0.0001', placeholder: '1.00' }, { name: 'feePercent', label: 'Fee/markup % (optional)', type: 'number', min: '0', step: '0.01' }];
    case 'bank-statement-csv-formatter':
      return [
        { name: 'csvText', label: 'CSV text', type: 'textarea', placeholder: 'Date,Description,Debit,Credit,Balance\n2026-05-01,Payment,100,0,900' },
        { name: 'delimiter', label: 'Delimiter', type: 'select', options: [{ label: 'Comma', value: ',' }, { label: 'Semicolon', value: ';' }, { label: 'Tab', value: 'tab' }] },
        { name: 'dateColumn', label: 'Date column index', type: 'number', min: '0', step: '1' },
        { name: 'descriptionColumn', label: 'Description column index', type: 'number', min: '0', step: '1' },
        { name: 'debitColumn', label: 'Debit column index', type: 'number', min: '0', step: '1' },
        { name: 'creditColumn', label: 'Credit column index', type: 'number', min: '0', step: '1' },
        { name: 'balanceColumn', label: 'Balance column index', type: 'number', min: '0', step: '1' },
      ];
    case 'savings-goal-calculator':
      return [money('goalAmount', 'Goal amount'), money('currentSavings', 'Current savings'), { name: 'targetDate', label: 'Target date', type: 'date' }, { name: 'rate', label: 'Expected interest rate % (optional)', type: 'number', min: '0', step: '0.01' }, currency];
    case 'credit-card-payoff-calculator':
      return [money('balance', 'Current balance'), rate(), money('monthlyPayment', 'Monthly payment'), currency];
    case 'credit-card-interest-calculator':
      return [money('balance', 'Outstanding balance'), rate(), { name: 'days', label: 'Days in billing cycle', type: 'number', min: '1', step: '1' }, currency];
    default:
      return [];
  }
}

function EmptyPreview({ darkMode, isApi }: { darkMode: boolean; isApi: boolean }) {
  return (
    <div className={`rounded-lg border p-5 text-sm ${darkMode ? 'border-white/10 bg-white/[0.04] text-slate-300' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>
      <div className="flex items-center gap-2 font-bold">
        <FileText className="h-4 w-4" />
        {isApi ? 'Live lookup requires backend/API setup.' : 'Enter details to see result.'}
      </div>
      <p className="mt-2 leading-6">
        {isApi
          ? 'The form, validation, loading, error, and integration states are ready. No fake banking data is displayed.'
          : 'Results update locally in your browser when enough valid input is available.'}
      </p>
    </div>
  );
}

function Notice({ children, tone = 'warn' }: { children: React.ReactNode; tone?: 'warn' | 'safe' | 'info' }) {
  const classes = tone === 'safe'
    ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-100'
    : tone === 'info'
    ? 'border-blue-300 bg-blue-50 text-blue-900 dark:border-blue-400/30 dark:bg-blue-500/10 dark:text-blue-100'
    : 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-100';
  return (
    <div className={`rounded-lg border p-3 text-sm leading-6 ${classes}`}>
      {children}
    </div>
  );
}

function Field({ field, value, onChange, darkMode }: { field: FieldConfig; value: string; onChange: (name: string, value: string) => void; darkMode: boolean }) {
  const base = `w-full rounded-lg border px-3 py-2 text-sm outline-none transition ${darkMode ? 'border-white/10 bg-white/[0.06] text-white placeholder-slate-500' : 'border-slate-200 bg-white text-slate-950 placeholder-slate-400'}`;
  return (
    <label className="block">
      <span className={`mb-1 block text-xs font-bold ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>{field.label}</span>
      {field.type === 'select' ? (
        <select value={value} onChange={event => onChange(field.name, event.target.value)} className={base} aria-label={field.label}>
          {field.options?.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      ) : field.type === 'textarea' ? (
        <textarea value={value} onChange={event => onChange(field.name, event.target.value)} placeholder={field.placeholder} className={`${base} min-h-28 resize-y`} aria-label={field.label} />
      ) : (
        <input value={value} onChange={event => onChange(field.name, event.target.value)} placeholder={field.placeholder} type={field.type || 'text'} min={field.min} step={field.step} className={base} aria-label={field.label} />
      )}
      {field.helper && <span className={`mt-1 block text-[11px] ${darkMode ? 'text-slate-500' : 'text-slate-500'}`}>{field.helper}</span>}
    </label>
  );
}

function ResultPreview({
  result,
  error,
  loading,
  darkMode,
  onCopy,
  onDownloadText,
  onDownloadCsv,
  onDownloadHtml,
  onPrint,
  status,
}: {
  result: ComputedResult | null;
  error: string;
  loading: boolean;
  darkMode: boolean;
  onCopy: () => void;
  onDownloadText: () => void;
  onDownloadCsv: () => void;
  onDownloadHtml: () => void;
  onPrint: () => void;
  status: string;
}) {
  if (loading) {
    return (
      <div className={`rounded-lg border p-5 ${darkMode ? 'border-white/10 bg-white/[0.05]' : 'border-slate-200 bg-white'}`}>
        <div className="flex items-center gap-2 text-sm font-bold"><Loader2 className="h-4 w-4 animate-spin" /> Loading trusted API result...</div>
      </div>
    );
  }
  if (error) {
    return (
      <Notice>
        <div className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      </Notice>
    );
  }
  if (!result) return <EmptyPreview darkMode={darkMode} isApi={false} />;
  return (
    <div className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className={`text-xs font-black uppercase ${darkMode ? 'text-cyan-300' : 'text-blue-600'}`}>Live result</div>
          <h3 className={`mt-1 text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>{result.title}</h3>
          <p className={`mt-1 text-sm leading-6 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{result.summary}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onCopy} className="btn-3d inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white"><Copy className="h-3.5 w-3.5" /> Copy</button>
          <button type="button" onClick={onDownloadText} className={`btn-3d inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold ${darkMode ? 'bg-white/[0.08] text-white' : 'bg-slate-100 text-slate-800'}`}><Download className="h-3.5 w-3.5" /> TXT</button>
          {result.csv && <button type="button" onClick={onDownloadCsv} className={`btn-3d inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold ${darkMode ? 'bg-white/[0.08] text-white' : 'bg-slate-100 text-slate-800'}`}><Download className="h-3.5 w-3.5" /> CSV</button>}
          {result.html && <button type="button" onClick={onDownloadHtml} className={`btn-3d inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold ${darkMode ? 'bg-white/[0.08] text-white' : 'bg-slate-100 text-slate-800'}`}><Download className="h-3.5 w-3.5" /> HTML</button>}
          {result.html && <button type="button" onClick={onPrint} className={`btn-3d inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold ${darkMode ? 'bg-white/[0.08] text-white' : 'bg-slate-100 text-slate-800'}`}><Printer className="h-3.5 w-3.5" /> Print</button>}
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {result.metrics.map(metric => (
          <div key={metric.label} className={`rounded-lg border p-3 ${metric.tone === 'good' ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-100' : metric.tone === 'danger' ? 'border-red-300 bg-red-50 text-red-900 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-100' : metric.tone === 'warn' ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-100' : darkMode ? 'border-white/10 bg-black/20 text-white' : 'border-slate-200 bg-slate-50 text-slate-950'}`}>
            <div className="text-[11px] font-black uppercase opacity-70">{metric.label}</div>
            <div className="mt-1 break-words text-sm font-bold">{metric.value}</div>
          </div>
        ))}
      </div>

      {result.link && (
        <div className={`mt-4 rounded-lg border p-3 font-mono text-xs leading-5 ${darkMode ? 'border-white/10 bg-black/30 text-cyan-100' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
          {result.link}
        </div>
      )}

      {result.details && result.details.length > 0 && (
        <div className={`mt-4 rounded-lg border p-3 text-sm leading-6 ${darkMode ? 'border-white/10 bg-black/20 text-slate-300' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
          {result.details.map(detail => <div key={detail} className="break-words">{detail}</div>)}
        </div>
      )}

      {result.notices?.map(notice => <div key={notice} className="mt-3"><Notice tone="info">{notice}</Notice></div>)}
      {status && <div className={`mt-3 text-xs font-semibold ${darkMode ? 'text-cyan-200' : 'text-blue-700'}`}>{status}</div>}
    </div>
  );
}

export function BankingPaymentTool() {
  const { activeToolId, currency, darkMode, superAdminTestBypassActive } = useApp();
  const toolId = activeToolId || 'ifsc-code-validator';
  const spec = bankingPaymentToolSpecs.find(item => item.id === toolId) || bankingPaymentToolSpecs[1];
  const [form, setForm] = useState<FormState>(() => defaultForm(spec.id, currency));
  const [people, setPeople] = useState<SplitPerson[]>(defaultPeople);
  const [debts, setDebts] = useState<DebtInput[]>(defaultDebts);
  const [apiResult, setApiResult] = useState<ComputedResult | null>(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    setForm(defaultForm(spec.id, currency));
    setPeople(defaultPeople);
    setDebts(defaultDebts);
    setApiResult(null);
    setApiError('');
    setStatus('');
  }, [currency, spec.id]);

  const fields = useMemo(() => fieldsForTool(spec.id), [spec.id]);

  const localComputation = useMemo(() => {
    if (spec.requiresApi) return { result: null as ComputedResult | null, error: '' };
    try {
      return { result: calculateLocalResult(spec.id, form, people, debts), error: '' };
    } catch (error) {
      return { result: null, error: error instanceof Error ? error.message : 'Unable to calculate result.' };
    }
  }, [debts, form, people, spec.id, spec.requiresApi]);

  const currentResult = spec.requiresApi ? apiResult : localComputation.result;
  const currentError = spec.requiresApi ? apiError : localComputation.error;

  const updateForm = (name: string, value: string) => {
    setForm(prev => ({ ...prev, [name]: value }));
    setStatus('');
  };

  const reset = () => {
    setForm(defaultForm(spec.id, currency));
    setPeople(defaultPeople);
    setDebts(defaultDebts);
    setApiResult(null);
    setApiError('');
    setStatus('Reset complete. Sensitive banking data was not stored.');
  };

  const apiConfigured = () => {
    if (['ifsc-code-finder', 'bank-branch-finder'].includes(spec.id)) return hasIFSCFinderApi();
    if (['bank-details-from-ifsc', 'micr-code-finder'].includes(spec.id)) return hasIFSCLookupApi() || (spec.id === 'micr-code-finder' && hasIFSCFinderApi());
    if (spec.id === 'swift-bic-code-finder') return hasSwiftLookupApi();
    if (spec.id === 'bank-holiday-checker') return hasBankHolidayApi();
    return false;
  };

  const apiEnvLabel = () => {
    if (['ifsc-code-finder', 'bank-branch-finder'].includes(spec.id)) return 'VITE_IFSC_API_URL';
    if (['bank-details-from-ifsc', 'micr-code-finder'].includes(spec.id)) return 'VITE_IFSC_LOOKUP_API_URL';
    if (spec.id === 'swift-bic-code-finder') return 'VITE_SWIFT_LOOKUP_API_URL';
    if (spec.id === 'bank-holiday-checker') return 'VITE_BANK_HOLIDAY_API_URL';
    return 'Trusted backend API';
  };

  const handleApiLookup = async () => {
    setApiError('');
    setStatus('');
    setApiResult(null);
    try {
      if (spec.id === 'ifsc-code-finder' && !hasRequired(form, ['bank', 'state', 'city', 'branch'])) throw new Error('Please enter bank, state, city, and branch.');
      if (spec.id === 'bank-details-from-ifsc') {
        const validation = validateIFSC(form.ifsc);
        if (!validation.valid) throw new Error('Please enter a valid IFSC code.');
      }
      if (spec.id === 'bank-branch-finder' && !hasRequired(form, ['bank', 'state', 'city'])) throw new Error('Please enter bank, state, and city.');
      if (spec.id === 'micr-code-finder' && !form.ifsc && !hasRequired(form, ['bank', 'state', 'city', 'branch'])) throw new Error('Enter IFSC code or complete bank/state/city/branch details.');
      if (spec.id === 'swift-bic-code-finder' && !hasRequired(form, ['bank', 'country', 'city'])) throw new Error('Please enter bank, country, and city.');
      if (spec.id === 'bank-holiday-checker' && !hasRequired(form, ['country', 'year'])) throw new Error('Please enter country and year.');
      if (!apiConfigured()) {
        if (superAdminTestBypassActive) {
          setApiResult(buildSuperAdminApiDemoResult(spec, form, apiEnvLabel()));
          setStatus('Super admin test preview generated. No real API/provider data was used.');
          return;
        }
        throw new MissingBankingApiError(`Live lookup requires ${apiEnvLabel()} setup. No fake banking data is shown.`);
      }
      setApiLoading(true);
      let result: ComputedResult | null = null;
      if (spec.id === 'ifsc-code-finder') {
        const rows = await findIFSCCode({ bank: form.bank, state: form.state, city: form.city, branch: form.branch });
        const normalized = rows.map(normalizeBankDetails);
        result = {
          title: normalized.length ? 'IFSC search results' : 'No IFSC result found',
          summary: normalized.length ? 'Results are from the configured trusted API.' : 'The configured API returned no matching records.',
          metrics: [{ label: 'Matches', value: String(normalized.length) }, { label: 'Source', value: apiEnvLabel() }],
          details: normalized.flatMap((row, index) => [`Result ${index + 1}`, ...Object.entries(row).map(([k, v]) => `${k}: ${v || '-'}`)]),
          text: normalized.map(row => objectToText('IFSC result', row)).join('\n\n'),
          csv: normalized.length ? toCsv(normalized) : undefined,
        };
      } else if (spec.id === 'bank-details-from-ifsc') {
        const data = await lookupIFSCDetails(validateIFSC(form.ifsc).normalized);
        const row = normalizeBankDetails(data);
        result = resultFromObject('Bank details from IFSC', 'Details are from the configured trusted API.', row, [bankingDisclaimersData.apiRequired]);
      } else if (spec.id === 'bank-branch-finder') {
        const rows = await findBankBranches({ bank: form.bank, state: form.state, city: form.city, branch: form.branch });
        const normalized = rows.map(normalizeBankDetails);
        result = {
          title: 'Bank branch results',
          summary: normalized.length ? 'Branch list is from the configured trusted API.' : 'No branches returned by the configured API.',
          metrics: [{ label: 'Branches', value: String(normalized.length) }, { label: 'Source', value: apiEnvLabel() }],
          details: normalized.flatMap((row, index) => [`Branch ${index + 1}`, ...Object.entries(row).map(([k, v]) => `${k}: ${v || '-'}`)]),
          text: normalized.map(row => objectToText('Bank branch', row)).join('\n\n'),
          csv: normalized.length ? toCsv(normalized) : undefined,
        };
      } else if (spec.id === 'micr-code-finder') {
        const data = await findMICRCode({ ifsc: form.ifsc, bank: form.bank, state: form.state, city: form.city, branch: form.branch });
        const rows = Array.isArray(data) ? data : [data];
        const normalized = rows.map(normalizeBankDetails);
        result = {
          title: normalized.length ? 'MICR lookup result' : 'No MICR result found',
          summary: 'MICR data must come from the configured trusted API or verified dataset.',
          metrics: [{ label: 'Matches', value: String(normalized.length) }, { label: 'Source', value: apiEnvLabel() }],
          details: normalized.flatMap((row, index) => [`Result ${index + 1}`, ...Object.entries(row).map(([k, v]) => `${k}: ${v || '-'}`)]),
          text: normalized.map(row => objectToText('MICR result', row)).join('\n\n'),
          csv: normalized.length ? toCsv(normalized) : undefined,
        };
      } else if (spec.id === 'swift-bic-code-finder') {
        const rows = await findSwiftBic({ bank: form.bank, country: form.country, city: form.city, branch: form.branch });
        const normalized = rows.map(normalizeSwift);
        result = {
          title: normalized.length ? 'SWIFT/BIC lookup result' : 'No SWIFT/BIC result found',
          summary: 'SWIFT/BIC codes must come from the configured trusted API.',
          metrics: [{ label: 'Matches', value: String(normalized.length) }, { label: 'Source', value: apiEnvLabel() }],
          details: normalized.flatMap((row, index) => [`Result ${index + 1}`, ...Object.entries(row).map(([k, v]) => `${k}: ${v || '-'}`)]),
          text: normalized.map(row => objectToText('SWIFT/BIC result', row)).join('\n\n'),
          csv: normalized.length ? toCsv(normalized) : undefined,
        };
      } else if (spec.id === 'bank-holiday-checker') {
        const rows = await getBankHolidays({ country: form.country, region: form.region, year: form.year });
        const normalized = rows.map(normalizeHoliday);
        result = {
          title: normalized.length ? 'Bank holiday results' : 'No holidays returned',
          summary: 'Holiday data must come from a verified dataset or trusted API.',
          metrics: [{ label: 'Holidays', value: String(normalized.length) }, { label: 'Source', value: apiEnvLabel() }],
          details: normalized.map(row => `${row.Date} ${row.Name} ${row.Region ? `(${row.Region})` : ''}`),
          text: normalized.map(row => objectToText('Bank holiday', row)).join('\n\n'),
          csv: normalized.length ? toCsv(normalized) : undefined,
        };
      }
      setApiResult(result);
      setStatus('Trusted API request completed.');
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'API request failed.');
    } finally {
      setApiLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await copyToClipboard(currentResult?.text || '');
      setStatus('Copied to clipboard.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Clipboard copy failed.');
    }
  };

  const handleDownloadText = () => {
    try {
      downloadText(`${fileSlug(spec.name)}.txt`, currentResult?.text || '');
      setStatus('TXT download started.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Download failed.');
    }
  };

  const handleDownloadCsv = () => {
    try {
      downloadText(`${fileSlug(spec.name)}.csv`, currentResult?.csv || '', 'text/csv');
      setStatus('CSV download started.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'CSV download failed.');
    }
  };

  const handleDownloadHtml = () => {
    try {
      downloadText(`${fileSlug(spec.name)}.html`, currentResult?.html || '', 'text/html');
      setStatus('HTML download started.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'HTML download failed.');
    }
  };

  const handlePrint = () => {
    try {
      printHtml(currentResult?.html || '');
      setStatus('Print dialog opened.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Print failed.');
    }
  };

  const updatePerson = (index: number, key: keyof SplitPerson, value: string) => {
    setPeople(prev => prev.map((person, i) => i === index ? { ...person, [key]: key === 'value' ? toNumber(value) : value } : person));
  };

  const updateDebt = (index: number, key: keyof DebtInput, value: string) => {
    setDebts(prev => prev.map((debt, i) => i === index ? { ...debt, [key]: key === 'name' ? value : toNumber(value) } : debt));
  };

  const renderDynamicRows = () => {
    if (spec.id === 'split-payment-calculator') {
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>People</h3>
            <button type="button" onClick={() => setPeople(prev => [...prev, { name: `Person ${prev.length + 1}`, value: 0 }])} className="btn-3d inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white"><Plus className="h-3.5 w-3.5" /> Add</button>
          </div>
          {people.map((person, index) => (
            <div key={`${index}-${person.name}`} className="grid grid-cols-[1fr_120px_36px] gap-2">
              <input value={person.name} onChange={event => updatePerson(index, 'name', event.target.value)} className={`rounded-lg border px-3 py-2 text-sm ${darkMode ? 'border-white/10 bg-white/[0.06] text-white' : 'border-slate-200 bg-white text-slate-950'}`} aria-label={`Person ${index + 1} name`} />
              <input value={String(person.value || '')} onChange={event => updatePerson(index, 'value', event.target.value)} type="number" className={`rounded-lg border px-3 py-2 text-sm ${darkMode ? 'border-white/10 bg-white/[0.06] text-white' : 'border-slate-200 bg-white text-slate-950'}`} aria-label={`Person ${index + 1} value`} placeholder={form.splitType === 'percentage' ? '%' : 'Amount'} />
              <button type="button" onClick={() => setPeople(prev => prev.filter((_, i) => i !== index))} disabled={people.length <= 1} className={`rounded-lg border p-2 ${darkMode ? 'border-white/10 text-slate-300 disabled:text-slate-700' : 'border-slate-200 text-slate-600 disabled:text-slate-300'}`} aria-label={`Remove ${person.name}`}><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      );
    }
    if (spec.id === 'debt-repayment-calculator') {
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>Debts</h3>
            <button type="button" onClick={() => setDebts(prev => [...prev, { name: `Debt ${prev.length + 1}`, balance: 0, annualRate: 0, minimumPayment: 0 }])} className="btn-3d inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white"><Plus className="h-3.5 w-3.5" /> Add</button>
          </div>
          {debts.map((debt, index) => (
            <div key={`${index}-${debt.name}`} className={`rounded-lg border p-3 ${darkMode ? 'border-white/10 bg-black/20' : 'border-slate-200 bg-slate-50'}`}>
              <div className="grid gap-2 sm:grid-cols-2">
                {(['name', 'balance', 'annualRate', 'minimumPayment'] as Array<keyof DebtInput>).map(key => (
                  <label key={key} className="block">
                    <span className={`mb-1 block text-[11px] font-bold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{key === 'annualRate' ? 'Annual rate %' : key === 'minimumPayment' ? 'Minimum payment' : key}</span>
                    <input value={String(debt[key] || '')} onChange={event => updateDebt(index, key, event.target.value)} type={key === 'name' ? 'text' : 'number'} className={`w-full rounded-lg border px-3 py-2 text-sm ${darkMode ? 'border-white/10 bg-white/[0.06] text-white' : 'border-slate-200 bg-white text-slate-950'}`} />
                  </label>
                ))}
              </div>
              <button type="button" onClick={() => setDebts(prev => prev.filter((_, i) => i !== index))} disabled={debts.length <= 1} className={`mt-3 inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-bold ${darkMode ? 'border-white/10 text-slate-300 disabled:text-slate-700' : 'border-slate-200 text-slate-600 disabled:text-slate-300'}`}><Trash2 className="h-3.5 w-3.5" /> Remove</button>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <section className={`rounded-lg border p-4 sm:p-5 ${darkMode ? 'border-white/10 bg-gray-900/80 text-white' : 'border-slate-200 bg-white text-slate-950'}`}>
      <div className="mb-5 grid gap-3">
        <Notice tone="safe">
          <div className="flex gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <span>{bankingDisclaimersData.security}</span>
          </div>
        </Notice>
        {spec.requiresApi && <Notice>{spec.apiNote || bankingDisclaimersData.apiRequired} Current endpoint: {apiEnvLabel()}.</Notice>}
        {spec.requiresApi && superAdminTestBypassActive && <Notice tone="info">Super admin test bypass active: missing API setup can generate a clearly labeled demo preview for UI testing only.</Notice>}
        {['upi-id-validator', 'upi-payment-link-generator', 'upi-qr-code-generator'].includes(spec.id) && <Notice tone="info">{bankingDisclaimersData.upi}</Notice>}
        {['emi-calculator', 'loan-eligibility-calculator', 'simple-interest-calculator', 'compound-interest-calculator', 'fd-calculator', 'rd-calculator', 'sip-calculator', 'bank-charges-calculator', 'neft-rtgs-imps-charges-calculator', 'currency-converter', 'savings-goal-calculator', 'credit-card-payoff-calculator', 'credit-card-interest-calculator', 'debt-repayment-calculator'].includes(spec.id) && <Notice tone="info">{bankingDisclaimersData.estimates}</Notice>}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(360px,1fr)]">
        <div className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-white/[0.035]' : 'border-slate-200 bg-slate-50'}`}>
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>Input details</h2>
              <p className={`mt-1 text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>Use real values only. Do not enter OTP, PIN, CVV, passwords, or full sensitive credentials.</p>
            </div>
            <button type="button" onClick={reset} className={`btn-3d inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold ${darkMode ? 'bg-white/[0.08] text-white' : 'bg-white text-slate-700'}`}><RefreshCcw className="h-3.5 w-3.5" /> Reset</button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map(field => <Field key={field.name} field={field} value={form[field.name] ?? ''} onChange={updateForm} darkMode={darkMode} />)}
          </div>
          {renderDynamicRows()}
          {spec.requiresApi && (
            <button type="button" onClick={handleApiLookup} disabled={apiLoading} className="btn-3d mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-60">
              {apiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              {apiConfigured() ? 'Run live lookup' : superAdminTestBypassActive ? 'Run test preview' : 'Check API setup'}
            </button>
          )}
          <p className={`mt-4 text-xs leading-5 ${darkMode ? 'text-slate-500' : 'text-slate-500'}`}>Sensitive banking data is not stored. Copy/download actions use your browser only.</p>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          {spec.requiresApi && !currentResult && !currentError && !apiLoading ? (
            <EmptyPreview darkMode={darkMode} isApi />
          ) : (
            <ResultPreview
              result={currentResult}
              error={currentError}
              loading={apiLoading}
              darkMode={darkMode}
              onCopy={handleCopy}
              onDownloadText={handleDownloadText}
              onDownloadCsv={handleDownloadCsv}
              onDownloadHtml={handleDownloadHtml}
              onPrint={handlePrint}
              status={status}
            />
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          ['How to use', 'Enter the required details, review the live preview, then copy, download, or print the result where available.'],
          ['Safety tips', 'Never enter OTP, UPI PIN, ATM PIN, CVV, card PIN, net banking password, or banking passwords.'],
          ['Logic/API note', spec.requiresApi ? 'This tool is API-ready and intentionally shows no fake banking records without a trusted endpoint.' : 'This tool uses local validation, formulas, parsing, or generation logic in the browser.'],
        ].map(([title, text]) => (
          <div key={title} className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-white/[0.035]' : 'border-slate-200 bg-slate-50'}`}>
            <div className={`font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>{title}</div>
            <p className={`mt-2 text-sm leading-6 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{text}</p>
          </div>
        ))}
      </div>

      <div className={`mt-6 rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-black/20' : 'border-slate-200 bg-slate-50'}`}>
        <div className="mb-3 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>{spec.name} FAQ</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {[
            [`Is ${spec.name} free?`, `Yes. ${spec.name} is free to use online.`],
            [`Does ${spec.name} verify real bank accounts?`, spec.requiresApi ? 'It can only show real data after a trusted API or verified dataset is configured.' : 'No. It provides local calculation, formatting, or format validation only.'],
            ['Is sensitive banking data stored?', 'No full account numbers, PINs, OTPs, CVV, or banking passwords are stored by this tool.'],
            ['Can I download the result?', 'Yes, available result formats include TXT, CSV, HTML, or print depending on the tool.'],
          ].map(([question, answer]) => (
            <div key={question} className={`rounded-lg border p-3 ${darkMode ? 'border-white/10 bg-white/[0.035]' : 'border-slate-200 bg-white'}`}>
              <h3 className="text-sm font-bold">{question}</h3>
              <p className={`mt-1 text-sm leading-6 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{answer}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default BankingPaymentTool;
