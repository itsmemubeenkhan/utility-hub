/* Pure loan payoff helpers (no DOM, so they run in both browser and
   node). A fixed-APR loan is simulated month by month: each month the
   lender adds interest = balance x APR / 12, then the payment comes
   off, interest first and the rest to principal. The balance reaches
   zero after n payments, the last one smaller. The closed form is
   n = -ln(1 - B x r / P) / ln(1 + r), rounded up, where B is the
   balance, r the monthly rate and P the monthly payment; the
   simulation below is what produces the schedule and the totals, and
   it agrees with the closed form on every verified case.

   Rounding: interest is accumulated exactly and rounded only for
   display. Real lenders differ by a few cents in how they round and
   whether they charge interest daily, so figures are planning
   estimates, not a payoff quote. Verified against published
   calculators (node, 2026-12-01):
     $10,000 at 9% APR, $250 a month: 48 payments, $1,933.88 interest,
       $11,933.88 total, final payment $183.88.
     Same loan at $300 a month: 39 payments, $1,550.66 interest,
       saves $383.22 and 9 months.
     $20,000 at 7% APR, $400 a month: 60 payments, $3,715.34 interest.
     Same loan at $500 a month: 46 payments, $2,841.23 interest,
       saves $874.11 and 14 months.
     $15,000 at 7% APR, $350 a month: 50 payments, $2,311.47 interest,
       final payment $161.47.
     Same loan at $450 a month: 38 payments, $1,728.86 interest,
       saves $582.61 and 12 months.
     $10,000 at 6% APR, $200 a month: 58 payments, $1,536.14 interest,
       final payment $136.14.
   Payment for a target: $20,000 at 7% cleared in 60 months needs
   $396.03 a month; $10,000 at 9% cleared in 48 months needs $248.86.

   Dates: the first payment is counted in the start month the user
   picks. 48 payments starting December 2026 end in November 2030;
   50 payments starting December 2026 end in January 2031.

   If the monthly payment does not cover one month of interest
   (P <= B x r) the balance never falls: the plan reports
   error 'payment-too-low' instead of a date. A one-off lump sum paid
   now comes straight off the balance before month 1. Extra paid
   every month goes straight to principal, so every later month
   charges less interest. */

export const MAX_MONTHS = 1200;
export const MAX_BALANCE = 100000000;
export const MAX_APR = 100;

export const SAMPLE = {
  balance: 10000,
  apr: 9,
  payment: 250,
  extra: 0,
  lumpSum: 0,
  startYear: 2026,
  startMonth: 12,
};

export const SAMPLE_EXTRA = {
  balance: 10000,
  apr: 9,
  payment: 250,
  extra: 50,
  lumpSum: 0,
  startYear: 2026,
  startMonth: 12,
};

export const SAMPLE_TARGET = {
  balance: 20000,
  apr: 7,
  months: 60,
};

export function round2(x) {
  return Math.round(x * 100) / 100;
}

export function monthlyRate(apr) {
  return apr / 100 / 12;
}

/* Closed-form number of payments (fractional), or Infinity when the
   payment never covers the monthly interest. */
export function monthsClosedForm(balance, apr, payment) {
  const r = monthlyRate(apr);
  if (balance <= 0) return 0;
  if (r === 0) return balance / payment;
  if (payment <= balance * r) return Infinity;
  return -Math.log(1 - (balance * r) / payment) / Math.log(1 + r);
}

/* Month-by-month payoff simulation. startYear/startMonth (1-12) is
   the month of the first payment. Returns the payoff month, the
   totals and a year-by-year schedule. */
export function payoffPlan(input) {
  const balance = Number(input.balance);
  const apr = Number(input.apr);
  const payment = Number(input.payment);
  const extra = Number(input.extra || 0);
  const lumpSum = Number(input.lumpSum || 0);
  const startYear = Number(input.startYear || 2026);
  const startMonth = Number(input.startMonth || 1);
  const monthly = payment + extra;

  if (!Number.isFinite(balance) || balance <= 0) return { error: 'bad-balance' };
  if (!Number.isFinite(apr) || apr < 0 || apr > MAX_APR) return { error: 'bad-apr' };
  if (!Number.isFinite(monthly) || monthly <= 0) return { error: 'bad-payment' };
  if (lumpSum < 0 || lumpSum >= balance) return { error: 'bad-lump' };
  if (!Number.isInteger(startYear) || startYear < 1900 || startYear > 2200) return { error: 'bad-date' };
  if (!Number.isInteger(startMonth) || startMonth < 1 || startMonth > 12) return { error: 'bad-date' };

  const r = monthlyRate(apr);
  let b = balance - lumpSum;
  if (monthly <= b * r) return { error: 'payment-too-low' };

  let totalInterest = 0;
  let totalPaid = 0;
  let n = 0;
  let finalPayment = 0;
  const yearly = [];
  let yearRow = null;

  while (b > 0.005 && n < MAX_MONTHS) {
    const interest = b * r;
    totalInterest += interest;
    const due = b + interest;
    let pay = monthly;
    if (pay >= due) pay = due;
    finalPayment = pay;
    b = due - pay;
    totalPaid += pay;
    n += 1;

    const d = new Date(startYear, startMonth - 1 + (n - 1), 1);
    const y = d.getFullYear();
    if (!yearRow || yearRow.year !== y) {
      yearRow = { year: y, payments: 0, paid: 0, principal: 0, interest: 0, balance: 0 };
      yearly.push(yearRow);
    }
    yearRow.payments += 1;
    yearRow.paid += pay;
    yearRow.principal += pay - interest;
    yearRow.interest += interest;
    yearRow.balance = Math.max(0, b);
  }

  if (n >= MAX_MONTHS) return { error: 'too-long' };

  const end = new Date(startYear, startMonth - 1 + (n - 1), 1);
  return {
    payments: n,
    payoffYear: end.getFullYear(),
    payoffMonth: end.getMonth() + 1,
    totalInterest: round2(totalInterest),
    totalPaid: round2(totalPaid),
    finalPayment: round2(finalPayment),
    monthlyPayment: round2(monthly),
    yearly: yearly.map((row) => ({
      year: row.year,
      payments: row.payments,
      paid: round2(row.paid),
      principal: round2(row.principal),
      interest: round2(row.interest),
      balance: round2(row.balance),
    })),
  };
}

/* The level monthly payment that clears a balance in exactly
   `months` payments. Rounded UP to the cent so the loan really ends
   on time: rounding down would leave a small balance behind. */
export function paymentForTarget(balance, apr, months) {
  const b = Number(balance);
  const m = Number(months);
  if (!Number.isFinite(b) || b <= 0) return null;
  if (!Number.isFinite(apr) || apr < 0 || apr > MAX_APR) return null;
  if (!Number.isInteger(m) || m < 1 || m > MAX_MONTHS) return null;
  const r = monthlyRate(apr);
  if (r === 0) return Math.ceil((b / m) * 100) / 100;
  return Math.ceil(((b * r) / (1 - Math.pow(1 + r, -m))) * 100) / 100;
}

/* Compare a plan with extra payments against the same loan at the
   plain monthly payment. Returns null when there is no extra to
   compare, or when either plan errors. */
export function compareWithExtra(input) {
  const base = payoffPlan({ ...input, extra: 0, lumpSum: 0 });
  const withExtra = payoffPlan(input);
  if (base.error || withExtra.error) return null;
  if (!input.extra && !input.lumpSum) return null;
  return {
    base,
    withExtra,
    monthsSaved: base.payments - withExtra.payments,
    interestSaved: round2(base.totalInterest - withExtra.totalInterest),
  };
}

export const MONTH_NAMES_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const MONTH_NAMES_ES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

export function payoffMonthLabel(plan, lang = 'en') {
  if (!plan || plan.error) return '';
  const names = lang === 'es' ? MONTH_NAMES_ES : MONTH_NAMES_EN;
  const month = names[plan.payoffMonth - 1];
  if (lang === 'es') return month + ' de ' + plan.payoffYear;
  return month + ' ' + plan.payoffYear;
}

export function yearsMonthsLabel(n, lang = 'en') {
  const years = Math.floor(n / 12);
  const months = n % 12;
  if (lang === 'es') {
    const y = years === 1 ? '1 año' : years + ' años';
    const m = months === 1 ? '1 mes' : months + ' meses';
    if (years === 0) return m;
    if (months === 0) return y;
    return y + ' y ' + m;
  }
  const y = years === 1 ? '1 year' : years + ' years';
  const m = months === 1 ? '1 month' : months + ' months';
  if (years === 0) return m;
  if (months === 0) return y;
  return y + ' ' + m;
}
