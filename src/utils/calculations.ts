export function round(value: number, digits = 2) {
  const factor = 10 ** digits;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function calculateBMI(weight: number, height: number, unit: 'metric' | 'imperial') {
  if (weight <= 0 || height <= 0) return null;
  const bmi = unit === 'metric' ? weight / ((height / 100) ** 2) : (703 * weight) / (height ** 2);
  if (!Number.isFinite(bmi)) return null;
  const category =
    bmi < 18.5 ? 'Underweight' :
    bmi < 25 ? 'Normal weight' :
    bmi < 30 ? 'Overweight' :
    'Obese';
  return { bmi, category };
}

export function calculateAge(birthDate: string, now = new Date()) {
  const birth = new Date(birthDate);
  if (Number.isNaN(birth.getTime()) || birth > now) return null;
  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  let days = now.getDate() - birth.getDate();
  if (days < 0) {
    months--;
    days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  const totalDays = Math.floor((now.getTime() - birth.getTime()) / 86400000);
  const nextBirthday = new Date(now.getFullYear(), birth.getMonth(), birth.getDate());
  if (nextBirthday < now) nextBirthday.setFullYear(now.getFullYear() + 1);
  return {
    years,
    months,
    days,
    totalDays,
    totalWeeks: Math.floor(totalDays / 7),
    totalHours: totalDays * 24,
    daysToNext: Math.ceil((nextBirthday.getTime() - now.getTime()) / 86400000),
  };
}

export function calculatePercentage(mode: 0 | 1 | 2, x: number, y: number) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  if ((mode === 1 || mode === 2) && y === 0) return null;
  if (mode === 0) return (x / 100) * y;
  if (mode === 1) return (x / y) * 100;
  if (x === 0) return null;
  return ((y - x) / x) * 100;
}

export function calculateSIP(monthly: number, annualRate: number, years: number) {
  if (monthly <= 0 || annualRate < 0 || years <= 0) return null;
  const months = years * 12;
  const invested = monthly * months;
  const monthlyRate = annualRate / 100 / 12;
  const fv = monthlyRate === 0
    ? invested
    : monthly * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
  const gains = fv - invested;
  return { fv, invested, gains, returns: invested ? (gains / invested) * 100 : 0 };
}

export function calculateEMI(principal: number, annualRate: number, months: number) {
  if (principal <= 0 || annualRate < 0 || months <= 0) return null;
  const monthlyRate = annualRate / 100 / 12;
  const emi = monthlyRate === 0
    ? principal / months
    : (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
  const total = emi * months;
  const interest = total - principal;
  return { emi, total, interest, interestPct: total ? (interest / total) * 100 : 0 };
}

export function calculateGST(amount: number, gstRate: number, type: 'exclusive' | 'inclusive') {
  if (amount <= 0 || gstRate < 0) return null;
  const rate = gstRate / 100;
  if (type === 'exclusive') {
    const gst = amount * rate;
    return { baseAmount: amount, gst, total: amount + gst };
  }
  const baseAmount = rate === -1 ? amount : amount / (1 + rate);
  return { baseAmount, gst: amount - baseAmount, total: amount };
}

export function calculateCompoundInterest(principal: number, annualRate: number, years: number, frequency: number) {
  if (principal <= 0 || annualRate < 0 || years <= 0 || frequency <= 0) return null;
  const amount = annualRate === 0
    ? principal
    : principal * Math.pow(1 + (annualRate / 100) / frequency, frequency * years);
  return { amount, interest: amount - principal };
}

export function calculateDiscount(original: number, discountPct: number) {
  if (original < 0 || discountPct < 0 || discountPct > 100) return null;
  const saved = original * discountPct / 100;
  return { saved, final: original - saved };
}

export function calculateFuel(distance: number, mileage: number, fuelPrice: number) {
  if (distance < 0 || mileage <= 0 || fuelPrice < 0) return null;
  const litres = distance / mileage;
  return { litres, cost: litres * fuelPrice };
}

export function calculateProfitLoss(cost: number, selling: number) {
  if (cost <= 0 || selling < 0) return null;
  const diff = selling - cost;
  return { diff, pct: (diff / cost) * 100, isProfit: diff >= 0 };
}

export function calculateSalary(annualGross: number, taxRate: number) {
  if (annualGross < 0 || taxRate < 0 || taxRate > 100) return null;
  const tax = annualGross * taxRate / 100;
  const net = annualGross - tax;
  return { monthly: net / 12, quarterly: net / 4, biweekly: net / 26, weekly: net / 52, daily: net / 260, tax };
}

export function calculateTip(bill: number, tipPct: number, people: number) {
  if (bill < 0 || tipPct < 0 || people <= 0) return null;
  const tipAmt = bill * tipPct / 100;
  const total = bill + tipAmt;
  return { tipAmt, total, perPerson: total / people };
}

export function calculateEngagementRate(interactions: number, followers: number) {
  if (interactions < 0 || followers <= 0) return null;
  return (interactions / followers) * 100;
}

export function calculateVideoEarnings(views: number, rpm: number) {
  if (views < 0 || rpm < 0) return null;
  return (views / 1000) * rpm;
}

export function parseRequiredPositive(value: string, label: string, allowZero = false) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  if (allowZero ? parsed < 0 : parsed <= 0) return null;
  return parsed;
}
