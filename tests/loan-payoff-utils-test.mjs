import assert from 'node:assert/strict';
import {
  payoffPlan,
  paymentForTarget,
  compareWithExtra,
  monthsClosedForm,
  payoffMonthLabel,
  yearsMonthsLabel,
  SAMPLE,
  SAMPLE_EXTRA,
  SAMPLE_TARGET,
} from '/home/hatch/workspace/utility-hub/lib/loan-payoff-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

/* Headline case, verified against calculatorwebsite.com (via
   themagiccodex.com): $10,000 at 9% APR, $250 a month. */
t('sample: 48 payments', () => {
  const p = payoffPlan(SAMPLE);
  assert.equal(p.error, undefined);
  assert.equal(p.payments, 48);
});
t('sample: $1,933.88 interest', () => {
  assert.equal(payoffPlan(SAMPLE).totalInterest, 1933.88);
});
t('sample: $11,933.88 total paid', () => {
  assert.equal(payoffPlan(SAMPLE).totalPaid, 11933.88);
});
t('sample: final payment $183.88', () => {
  assert.equal(payoffPlan(SAMPLE).finalPayment, 183.88);
});
t('sample: payoff November 2030 from December 2026', () => {
  const p = payoffPlan(SAMPLE);
  assert.equal(p.payoffYear, 2030);
  assert.equal(p.payoffMonth, 11);
  assert.equal(payoffMonthLabel(p, 'en'), 'November 2030');
  assert.equal(payoffMonthLabel(p, 'es'), 'noviembre de 2030');
});

/* Same loan at $300 a month: 39 payments, $1,550.66 interest. */
t('$300 a month: 39 payments', () => {
  assert.equal(payoffPlan({ ...SAMPLE, payment: 300 }).payments, 39);
});
t('$300 a month: $1,550.66 interest', () => {
  assert.equal(payoffPlan({ ...SAMPLE, payment: 300 }).totalInterest, 1550.66);
});
t('$300 a month saves $383.22 and 9 months', () => {
  const c = compareWithExtra({ ...SAMPLE, extra: 50 });
  assert.equal(c.monthsSaved, 9);
  assert.equal(c.interestSaved, 383.22);
});

/* $20,000 at 7% APR, $400 a month: 60 payments, $3,715.34 interest
   (digitalcalculators.net). */
t('$20k at 7% $400: 60 payments', () => {
  const p = payoffPlan({ balance: 20000, apr: 7, payment: 400, startYear: 2026, startMonth: 12 });
  assert.equal(p.payments, 60);
  assert.equal(p.totalInterest, 3715.34);
});
t('$20k at 7% $500: 46 payments, $2,841.23 interest', () => {
  const p = payoffPlan({ balance: 20000, apr: 7, payment: 500, startYear: 2026, startMonth: 12 });
  assert.equal(p.payments, 46);
  assert.equal(p.totalInterest, 2841.23);
});
t('$20k extra $100 saves $874.11 and 14 months', () => {
  const c = compareWithExtra({ balance: 20000, apr: 7, payment: 400, extra: 100, startYear: 2026, startMonth: 12 });
  assert.equal(c.monthsSaved, 14);
  assert.equal(c.interestSaved, 874.11);
});

/* $15,000 at 7% APR, $350 a month: 50 payments (maazzindani.com);
   interest $2,311.47 here, $2,311.49 there: 2 cents of lender
   rounding, the month count and the $582.61 saving agree exactly. */
t('$15k at 7% $350: 50 payments, payoff January 2031', () => {
  const p = payoffPlan({ balance: 15000, apr: 7, payment: 350, startYear: 2026, startMonth: 12 });
  assert.equal(p.payments, 50);
  assert.equal(p.payoffYear, 2031);
  assert.equal(p.payoffMonth, 1);
  assert.equal(p.finalPayment, 161.47);
});
t('$15k at 7% $450: 38 payments, saves $582.61 and 12 months', () => {
  const c = compareWithExtra({ balance: 15000, apr: 7, payment: 350, extra: 100, startYear: 2026, startMonth: 12 });
  assert.equal(c.withExtra.payments, 38);
  assert.equal(c.monthsSaved, 12);
  assert.equal(c.interestSaved, 582.61);
});

/* $10,000 at 6% APR, $200 a month: 58 payments, $1,536.14 interest,
   final payment $136.14 (freecalculator.io). */
t('$10k at 6% $200: 58 payments, $1,536.14 interest, final $136.14', () => {
  const p = payoffPlan({ balance: 10000, apr: 6, payment: 200, startYear: 2026, startMonth: 12 });
  assert.equal(p.payments, 58);
  assert.equal(p.totalInterest, 1536.14);
  assert.equal(p.finalPayment, 136.14);
});

/* Closed form agrees with the simulation on the headline case. */
t('closed form: 47.73 months rounds up to 48', () => {
  const m = monthsClosedForm(10000, 9, 250);
  assert.ok(Math.abs(m - 47.7348) < 0.001, 'got ' + m);
  assert.equal(Math.ceil(m), 48);
});
t('closed form: payment below monthly interest is Infinity', () => {
  assert.equal(monthsClosedForm(10000, 9, 75), Infinity);
  assert.equal(monthsClosedForm(10000, 9, 50), Infinity);
});

/* Payment too small to cover one month of interest: no date. */
t('payment below monthly interest errors', () => {
  assert.equal(payoffPlan({ ...SAMPLE, payment: 75 }).error, 'payment-too-low');
  assert.equal(payoffPlan({ ...SAMPLE, payment: 50 }).error, 'payment-too-low');
});
t('payment exactly at monthly interest errors', () => {
  assert.equal(payoffPlan({ balance: 10000, apr: 12, payment: 100 }).error, 'payment-too-low');
});

/* Target-date mode: the payment it returns really clears the loan
   in that many months when simulated. */
t('target: $20k at 7% in 60 months needs $396.03', () => {
  assert.equal(paymentForTarget(20000, 7, 60), 396.03);
});
t('target: $10k at 9% in 48 months needs $248.86', () => {
  assert.equal(paymentForTarget(10000, 9, 48), 248.86);
});
t('target payment clears the loan in the target months', () => {
  const pmt = paymentForTarget(SAMPLE_TARGET.balance, SAMPLE_TARGET.apr, SAMPLE_TARGET.months);
  const p = payoffPlan({ balance: 20000, apr: 7, payment: pmt, startYear: 2026, startMonth: 12 });
  assert.equal(p.payments, 60);
});
t('target: 0% APR divides the balance', () => {
  assert.equal(paymentForTarget(12000, 0, 12), 1000);
});
t('target: invalid months return null', () => {
  assert.equal(paymentForTarget(10000, 9, 0), null);
  assert.equal(paymentForTarget(10000, 9, 1201), null);
});

/* Lump sum now comes straight off the balance. */
t('lump sum shortens the loan', () => {
  const p = payoffPlan({ ...SAMPLE, lumpSum: 2000 });
  assert.ok(p.payments < 48, 'got ' + p.payments);
  assert.equal(p.payments, 37);
});
t('lump sum equal to the balance errors', () => {
  assert.equal(payoffPlan({ ...SAMPLE, lumpSum: 10000 }).error, 'bad-lump');
});

/* 0% APR: no interest at all. */
t('0% APR: balance divided by payment, zero interest', () => {
  const p = payoffPlan({ balance: 12000, apr: 0, payment: 1000, startYear: 2026, startMonth: 12 });
  assert.equal(p.payments, 12);
  assert.equal(p.totalInterest, 0);
  assert.equal(p.totalPaid, 12000);
});

/* Year-by-year schedule adds up. */
t('yearly schedule: rows sum to the totals', () => {
  const p = payoffPlan(SAMPLE);
  const paid = p.yearly.reduce((a, r) => a + r.paid, 0);
  const interest = p.yearly.reduce((a, r) => a + r.interest, 0);
  const payments = p.yearly.reduce((a, r) => a + r.payments, 0);
  assert.ok(Math.abs(paid - p.totalPaid) < 0.02, 'paid ' + paid);
  assert.ok(Math.abs(interest - p.totalInterest) < 0.02, 'interest ' + interest);
  assert.equal(payments, 48);
  assert.equal(p.yearly[0].year, 2026);
  assert.equal(p.yearly[p.yearly.length - 1].year, 2030);
  assert.equal(p.yearly[p.yearly.length - 1].balance, 0);
});
t('yearly schedule: first year is one December payment, $75 interest', () => {
  const p = payoffPlan(SAMPLE);
  assert.equal(p.yearly[0].interest, 75);
  assert.equal(p.yearly[0].payments, 1);
  assert.equal(p.yearly[1].year, 2027);
  assert.equal(p.yearly[1].payments, 12);
});

/* compareWithExtra returns null when there is nothing extra. */
t('no extra means no comparison', () => {
  assert.equal(compareWithExtra(SAMPLE), null);
});
t('sample extra: $50 more a month', () => {
  const c = compareWithExtra(SAMPLE_EXTRA);
  assert.ok(c.monthsSaved > 0);
  assert.equal(c.withExtra.payments, 39);
  assert.equal(c.monthsSaved, 9);
});

/* Labels. */
t('yearsMonthsLabel: 48 months is 4 years', () => {
  assert.equal(yearsMonthsLabel(48, 'en'), '4 years');
  assert.equal(yearsMonthsLabel(50, 'en'), '4 years 2 months');
  assert.equal(yearsMonthsLabel(1, 'en'), '1 month');
  assert.equal(yearsMonthsLabel(50, 'es'), '4 años y 2 meses');
  assert.equal(yearsMonthsLabel(13, 'es'), '1 año y 1 mes');
});

console.log('loan-payoff-utils: ' + n + '/' + n + ' passed');
