import {
  calculateBMI,
  calculateCompoundInterest,
  calculateDiscount,
  calculateEMI,
  calculateFuel,
  calculateGST,
  calculatePercentage,
  calculateProfitLoss,
  calculateSalary,
  calculateSIP,
  calculateTip,
} from '../src/utils/calculations.ts';

function near(actual, expected, tolerance = 0.01) {
  return Math.abs(actual - expected) <= tolerance;
}

function assert(name, condition) {
  if (!condition) throw new Error(`Formula check failed: ${name}`);
}

const bmi = calculateBMI(70, 175, 'metric');
assert('BMI metric', bmi && near(bmi.bmi, 22.86));

const pct = calculatePercentage(0, 25, 200);
assert('Percentage X% of Y', pct === 50);

const sip = calculateSIP(5000, 12, 10);
assert('SIP invested', sip && sip.invested === 600000);
assert('SIP future value', sip && near(sip.fv, 1161695.38, 1));

const emi = calculateEMI(1000000, 8.5, 120);
assert('EMI', emi && near(emi.emi, 12398.07, 1));

const gst = calculateGST(1000, 18, 'exclusive');
assert('GST exclusive', gst && gst.total === 1180);

const ci = calculateCompoundInterest(100000, 8, 5, 12);
assert('Compound interest', ci && near(ci.amount, 148984.57, 1));

const discount = calculateDiscount(1000, 20);
assert('Discount', discount && discount.final === 800);

const fuel = calculateFuel(300, 15, 100);
assert('Fuel cost', fuel && fuel.cost === 2000);

const pl = calculateProfitLoss(1000, 1200);
assert('Profit loss', pl && pl.diff === 200 && pl.pct === 20);

const salary = calculateSalary(120000, 20);
assert('Salary monthly', salary && salary.monthly === 8000);

const tip = calculateTip(100, 15, 2);
assert('Tip per person', tip && tip.perPerson === 57.5);

console.log('All formula checks passed.');
