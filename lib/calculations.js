/* UtilityHub shared calculator engine, pure math, no DOM, no dependencies.
   Ported from the verified FinanceScout static build; benchmarks preserved. */
import { textStats, readingSeconds, formatDuration, convertCase } from './text-tools.js';
import { analyzeText } from './readability-utils.js';

export function pmt(pv, r, n) {
  if (n <= 0) return 0;
  if (r === 0) return pv / n;
  return (pv * r) / (1 - Math.pow(1 + r, -n));
}

export function fvAnnuity(payment, r, n) {
  if (n <= 0) return 0;
  if (r === 0) return payment * n;
  return (payment * (Math.pow(1 + r, n) - 1)) / r;
}

export function round2(x) {
  return Math.round((x + Number.EPSILON) * 100) / 100;
}

export function fmt(n) {
  return (
    '$' +
    Number(n).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

/* Result shape:
   { outputs: [{label, value, highlight?}], donut: {labels, values, colors} | null,
     line: {labels, values, title} | null,
     stacked: {labels, series: [{name, values, color}], title} | null,
     note?: string, warn?: boolean } */

/* Spanish (neutral US) strings for every user-facing result label.
   English stays inline as the source; L() picks the locale at call time. */
const ES_STRINGS = {
  'Monthly principal & interest': 'Capital e intereses mensuales',
  'Loan amount': 'Monto del préstamo',
  'Property tax (monthly)': 'Impuestos a la propiedad (mensual)',
  'Home insurance (monthly)': 'Seguro de vivienda (mensual)',
  'PMI (monthly)': 'PMI (mensual)',
  'Total monthly payment': 'Pago mensual total',
  'Total interest over loan': 'Interés total del préstamo',
  'Total cost of loan': 'Costo total del préstamo',
  'Max monthly housing payment': 'Pago máximo mensual de vivienda',
  'Max home price you can afford': 'Precio máximo de vivienda que puedes pagar',
  'Max loan amount': 'Monto máximo del préstamo',
  'Front-end limit (28% of income)': 'Límite inicial (28% del ingreso)',
  'Back-end limit (36% minus debts)': 'Límite total (36% menos deudas)',
  'Monthly payment': 'Pago mensual',
  'Total interest': 'Interés total',
  'Total repayment': 'Reembolso total',
  'Number of payments': 'Número de pagos',
  'Monthly EMI': 'Cuota mensual (EMI)',
  'Principal amount': 'Monto del capital',
  'Total payment': 'Pago total',
  'Future value': 'Valor futuro',
  'Total contributions': 'Aportaciones totales',
  'Interest earned': 'Interés ganado',
  'Required monthly deposit': 'Depósito mensual requerido',
  'Total deposits': 'Depósitos totales',
  'Projected total': 'Total proyectado',
  'Payoff time': 'Tiempo para liquidar',
  'Debt-free in': 'Libre de deudas en',
  'Total paid': 'Total pagado',
  'Current monthly payment': 'Pago mensual actual',
  'New monthly payment': 'Nuevo pago mensual',
  'Monthly savings': 'Ahorro mensual',
  'Breakeven point': 'Punto de equilibrio',
  'Old loan total interest': 'Interés total del préstamo anterior',
  'New loan total interest': 'Interés total del préstamo nuevo',
  'Lifetime interest savings': 'Ahorro total en intereses',
  Recommendation: 'Recomendación',
  'Total cost of vehicle': 'Costo total del vehículo',
  'Net pay per paycheck': 'Pago neto por cheque',
  'Gross pay per paycheck': 'Pago bruto por cheque',
  'Net annual take-home': 'Ingreso neto anual',
  'Federal income tax': 'Impuesto federal sobre la renta',
  'FICA (Social Security + Medicare)': 'FICA (Seguro Social + Medicare)',
  'State tax (flat estimate)': 'Impuesto estatal (estimación fija)',
  'Effective tax rate': 'Tasa impositiva efectiva',
  'Projected retirement value': 'Valor proyectado de jubilación',
  'Investment growth': 'Crecimiento de la inversión',
  'Employer match received': 'Aportación patronal recibida',
  'Monthly contribution (with match)': 'Aportación mensual (con match)',
  Principal: 'Capital',
  Interest: 'Interés',
  Contributions: 'Aportaciones',
  'Your deposits': 'Tus depósitos',
  'Original debt': 'Deuda original',
  'Interest paid': 'Interés pagado',
  'Old loan interest': 'Interés del préstamo anterior',
  'New loan interest': 'Interés del préstamo nuevo',
  'Vehicle (net)': 'Vehículo (neto)',
  'Take-home pay': 'Sueldo neto',
  'Federal tax': 'Impuesto federal',
  FICA: 'FICA',
  'State tax': 'Impuesto estatal',
  'Card balance': 'Saldo de la tarjeta',
  'Your contributions': 'Tus aportaciones',
  'Employer match': 'Aportación patronal',
  Growth: 'Crecimiento',
  'Remaining loan balance by year': 'Saldo restante del préstamo por año',
  'Max home price at different income ratios': 'Precio máximo de vivienda según tu ingreso',
  'Remaining balance by year': 'Saldo restante por año',
  'Remaining debt by year': 'Deuda restante por año',
  'Projected savings over time': 'Ahorros proyectados en el tiempo',
  'Cumulative principal vs interest paid': 'Capital vs interés acumulado pagado',
  'Principal repaid': 'Capital pagado',
  'Balance growth over time': 'Crecimiento del saldo en el tiempo',
  'Projected balance': 'Saldo proyectado',
  'Contributions vs projected growth': 'Aportaciones vs crecimiento proyectado',
  'Projected value': 'Valor proyectado',
  'Standard monthly payment': 'Pago mensual estándar',
  'Extra monthly payment': 'Pago mensual adicional',
  'Payoff with extra payments': 'Liquidación con pagos adicionales',
  'Interest saved with extra': 'Interés ahorrado con adicionales',
  'Net worth': 'Patrimonio neto',
  'Total assets': 'Activos totales',
  'Total liabilities': 'Pasivos totales',
  'Cash & savings': 'Efectivo y ahorros',
  Investments: 'Inversiones',
  'Real estate': 'Bienes raíces',
  'Retirement accounts': 'Cuentas de jubilación',
  'Other assets': 'Otros activos',
  'Mortgage balance': 'Saldo de hipoteca',
  'Student loans': 'Préstamos estudiantiles',
  'Credit card debt': 'Deuda de tarjetas de crédito',
  'Car loans': 'Préstamos de auto',
  'Other debts': 'Otras deudas',
  Assets: 'Activos',
  Liabilities: 'Pasivos',
  'Debt-to-asset ratio': 'Relación deuda-activos',
  'Monthly take-home income': 'Ingreso mensual neto',
  'Needs budget (50%)': 'Presupuesto de necesidades (50%)',
  'Wants budget (30%)': 'Presupuesto de deseos (30%)',
  'Savings target (20%)': 'Meta de ahorro (20%)',
  'Your needs spending': 'Tu gasto en necesidades',
  'Your wants spending': 'Tu gasto en deseos',
  'Your savings': 'Tus ahorros',
  'Needs difference': 'Diferencia en necesidades',
  'Wants difference': 'Diferencia en deseos',
  'Savings difference': 'Diferencia en ahorros',
  Needs: 'Necesidades',
  Wants: 'Deseos',
  'Budget status': 'Estado del presupuesto',
  'Monthly expenses': 'Gastos mensuales',
  'Target fund size': 'Tamaño objetivo del fondo',
  'Current savings': 'Ahorros actuales',
  'Remaining to save': 'Falta por ahorrar',
  'Months to reach goal': 'Meses para alcanzar la meta',
  'Monthly savings amount': 'Monto de ahorro mensual',
  'Coverage (months)': 'Cobertura (meses)',
  'Amount today': 'Cantidad hoy',
  'Future cost': 'Costo futuro',
  'Purchasing power today': 'Poder adquisitivo hoy',
  'Cumulative inflation': 'Inflación acumulada',
  'Cost growth over time': 'Crecimiento del costo en el tiempo',
  'Total ROI': 'ROI total',
  'Annualized return': 'Rendimiento anualizado',
  'Initial investment': 'Inversión inicial',
  'Total gain': 'Ganancia total',
  'Investment period': 'Período de inversión',
  'College cost today (annual)': 'Costo universitario hoy (anual)',
  'Projected 4-year college cost': 'Costo universitario proyectado (4 años)',
  'Years until college': 'Años hasta la universidad',
  'Current college savings': 'Ahorros universitarios actuales',
  'Projected savings at college': 'Ahorros proyectados al inicio',
  'Monthly contribution needed': 'Aporte mensual necesario',
  Shortfall: 'Faltante',
  'Gross monthly income': 'Ingreso mensual bruto',
  'Total monthly debts': 'Deudas mensuales totales',
  'DTI ratio': 'Relación DTI',
  'Housing DTI': 'DTI de vivienda',
  'DTI rating': 'Calificación DTI',
  'Annual salary': 'Salario anual',
  'Hourly rate': 'Tarifa por hora',
  'Hours per week': 'Horas por semana',
  'Weeks per year': 'Semanas por año',
  'Equivalent hourly rate': 'Equivalente por hora',
  'Equivalent annual salary': 'Equivalente anual',
  'Equivalent monthly pay': 'Equivalente mensual',
  'Equivalent weekly pay': 'Equivalente semanal',
  'Max affordable car price': 'Precio máximo de auto asequible',
  'Monthly car budget (15%)': 'Presupuesto mensual de auto (15%)',
  'Down payment': 'Pago inicial',
  'Trade-in value': 'Valor de intercambio',
  'Estimated monthly payment': 'Pago mensual estimado',
  'Max loan amount': 'Monto máximo del préstamo',
  'Monthly rent': 'Renta mensual',
  'Home price': 'Precio de la vivienda',
  'Years staying': 'Años de permanencia',
  'Total cost of buying': 'Costo total de comprar',
  'Total cost of renting': 'Costo total de rentar',
  'Cheaper option': 'Opción más barata',
  'Difference': 'Diferencia',
  'Home equity': 'Capital inmobiliario',
  'Loan-to-value (LTV)': 'Préstamo-valor (LTV)',
  'Max HELOC amount (80% CLTV)': 'Monto máximo de HELOC (80% CLTV)',
  'Available to borrow': 'Disponible para pedir prestado',
  'Estimated HELOC payment': 'Pago estimado de HELOC',
  'Compounding periods per year': 'Períodos de capitalización por año',
  'Converted APY': 'APY convertido',
  'Converted APR': 'APR convertido',
  'Bill amount': 'Monto de la cuenta',
  'Tip percentage': 'Porcentaje de propina',
  'Tip amount': 'Monto de la propina',
  'Total with tip': 'Total con propina',
  'Per person': 'Por persona',
  'Number of people': 'Número de personas',
  'Regular hours': 'Horas regulares',
  'Overtime hours': 'Horas extra',
  'Overtime rate': 'Tarifa de horas extra',
  'Regular pay': 'Pago regular',
  'Overtime pay': 'Pago de horas extra',
  'Total weekly pay': 'Pago semanal total',
  'Total annual pay': 'Pago anual total',
  'Remaining income': 'Ingreso restante',
  'Employee annual contribution': 'Aporte anual del empleado',
  'Employer annual match': 'Aporte anual del empleador',
  'Total annual contribution': 'Aporte anual total',
  'Tax savings (est.)': 'Ahorro fiscal (est.)',
  'Projected value at retirement': 'Valor proyectado a la jubilación',
  'IRS limit 2026': 'Límite del IRS 2026',
  'Over the limit by': 'Exceso sobre el límite',
  'High-yield APY': 'APY de alto rendimiento',
  'Regular account APY': 'APY de cuenta regular',
  'Interest earned (high-yield)': 'Interés ganado (alto rendimiento)',
  'Interest earned (regular)': 'Interés ganado (regular)',
  'Extra earned vs regular': 'Ganancia adicional vs regular',
  'Purchase price': 'Precio de compra',
  'Sale price': 'Precio de venta',
  'Capital gain': 'Ganancia de capital',
  'Holding period': 'Período de tenencia',
  'Tax rate applied': 'Tasa impositiva aplicada',
  'Tax owed': 'Impuesto adeudado',
  'Net proceeds': 'Ganancia neta',
  'Loan A': 'Préstamo A',
  'Loan B': 'Préstamo B',
  'Better option': 'Mejor opción',
  'Payment difference': 'Diferencia de pago',
  'Interest difference': 'Diferencia de interés',
  'Gross pay': 'Pago bruto',
  'Pre-tax deductions': 'Deducciones antes de impuestos',
  'Post-tax deductions': 'Deducciones después de impuestos',
  'Net pay': 'Pago neto',
  Bills: 'Facturas',
  'Debt payments': 'Pagos de deudas',
  'Spending money': 'Dinero para gastos',
  Unallocated: 'Sin asignar',
  'Long-term': 'Largo plazo',
  'Short-term': 'Corto plazo',
  'Winner': 'Ganador',
  'Roth value (after tax)': 'Valor Roth (después de impuestos)',
  'Traditional value (after tax)': 'Valor tradicional (después de impuestos)',
  'Tax paid now (Roth)': 'Impuestos pagados ahora (Roth)',
  'Tax paid at withdrawal (Traditional)': 'Impuestos pagados al retirar (tradicional)',
  'Years invested': 'Años invertidos',
  'Difference': 'Diferencia',
  'Traditional IRA': 'IRA tradicional',
  'Payoff time (biweekly)': 'Tiempo de pago (quincenal)',
  'Payoff time (standard)': 'Tiempo de pago (estándar)',
  'Years saved': 'Años ahorrados',
  'Interest saved': 'Interés ahorrado',
  'Biweekly payment': 'Pago quincenal',
  'Standard total interest': 'Interés total estándar',
  'Biweekly total interest': 'Interés total quincenal',
  'Standard schedule': 'Calendario estándar',
  'Biweekly schedule': 'Calendario quincenal',
  'years': 'años',
};

function L(lang, s) {
  return lang === 'es' ? (ES_STRINGS[s] !== undefined ? ES_STRINGS[s] : s) : s;
}

/* Chart year-axis label: 'Yr 5' -> 'Año 5' in Spanish. */
function YR(lang) {
  return lang === 'es' ? 'Año ' : 'Yr ';
}

/* ---------- 1. Mortgage ---------- */
export function mortgage(v, lang = 'en') {
  const home = v.homePrice, down = v.downPayment, rate = v.rate / 100 / 12, n = v.years * 12;
  const loan = Math.max(0, home - down);
  const pay = pmt(loan, rate, n);
  const tax = (v.tax || 0) / 12, ins = (v.insurance || 0) / 12;
  let pmi = 0;
  if (down < home * 0.2 && v.includePmi) pmi = (loan * 0.005) / 12;
  const total = pay + tax + ins + pmi;
  let bal = loan, totInt = 0;
  const balPts = [], labPts = [];
  for (let m = 1; m <= n; m++) {
    const i = bal * rate;
    totInt += i;
    bal = Math.max(0, bal - (pay - i));
    if (m % 12 === 0 || m === n) {
      balPts.push(round2(bal));
      labPts.push(YR(lang) + Math.ceil(m / 12));
    }
  }
  return {
    outputs: [
      { label: L(lang, 'Monthly principal & interest'), value: fmt(pay), highlight: true },
      { label: L(lang, 'Loan amount'), value: fmt(loan) },
      { label: L(lang, 'Property tax (monthly)'), value: fmt(tax) },
      { label: L(lang, 'Home insurance (monthly)'), value: fmt(ins) },
      { label: L(lang, 'PMI (monthly)'), value: fmt(pmi) },
      { label: L(lang, 'Total monthly payment'), value: fmt(total), highlight: true },
      { label: L(lang, 'Total interest over loan'), value: fmt(totInt) },
      { label: L(lang, 'Total cost of loan'), value: fmt(loan + totInt) },
    ],
    donut: { labels: [L(lang, 'Principal'), L(lang, 'Interest')], values: [loan, totInt], colors: ['#1e3a8a', '#38bdf8'] },
    line: { labels: labPts, values: balPts, title: L(lang, 'Remaining loan balance by year') },
    stacked: null,
  };
}

/* ---------- 2. Home affordability ---------- */
export function affordability(v, lang = 'en') {
  const annual = v.income, debt = v.debtPayments || 0;
  const rate = v.rate / 100 / 12, n = v.years * 12, down = v.downPct / 100;
  const maxHouse = (annual * 0.28) / 12; // 28% front-end rule
  const maxTotal = (annual * 0.36) / 12 - debt; // 36% back-end rule
  const allowed = Math.max(0, Math.min(maxHouse, maxTotal));
  const loan = (allowed * (1 - Math.pow(1 + rate, -n))) / (rate || 1e-9);
  const price = down >= 1 ? 0 : loan / (1 - down);
  const maxHousePts = [], lab = [];
  [0.2, 0.25, 0.28, 0.32, 0.36].forEach((r) => {
    const a = Math.max(0, Math.min((annual * r) / 12, (annual * 0.36) / 12 - debt));
    const l = (a * (1 - Math.pow(1 + rate, -n))) / (rate || 1e-9);
    maxHousePts.push(round2(down >= 1 ? 0 : l / (1 - down)));
    lab.push(Math.round(r * 100) + '%');
  });
  return {
    outputs: [
      { label: L(lang, 'Max monthly housing payment'), value: fmt(allowed), highlight: true },
      { label: L(lang, 'Max home price you can afford'), value: fmt(price), highlight: true },
      { label: L(lang, 'Max loan amount'), value: fmt(loan) },
      { label: L(lang, 'Front-end limit (28% of income)'), value: fmt(maxHouse) },
      { label: L(lang, 'Back-end limit (36% minus debts)'), value: fmt(maxTotal) },
    ],
    donut: null,
    line: { labels: lab, values: maxHousePts, title: L(lang, 'Max home price at different income ratios') },
    stacked: null,
  };
}

/* ---------- 3. Loan payment (generic) ---------- */
export function loanpayment(v, lang = 'en') {
  const loan = v.amount, rate = v.rate / 100 / 12, n = v.years * 12 + (v.months || 0);
  const pay = pmt(loan, rate, n);
  let bal = loan, totInt = 0;
  const pts = [], lab = [];
  for (let m = 1; m <= n; m++) {
    const i = bal * rate;
    totInt += i;
    bal = Math.max(0, bal - (pay - i));
    if (m % 12 === 0 || m === n) {
      pts.push(round2(bal));
      lab.push(YR(lang) + Math.ceil(m / 12));
    }
  }
  return {
    outputs: [
      { label: L(lang, 'Monthly payment'), value: fmt(pay), highlight: true },
      { label: L(lang, 'Total interest'), value: fmt(totInt) },
      { label: L(lang, 'Total repayment'), value: fmt(loan + totInt) },
      { label: L(lang, 'Number of payments'), value: String(n) },
    ],
    donut: { labels: [L(lang, 'Principal'), L(lang, 'Interest')], values: [loan, totInt], colors: ['#1e3a8a', '#38bdf8'] },
    line: { labels: lab, values: pts, title: L(lang, 'Remaining balance by year') },
    stacked: null,
  };
}

/* ---------- 4. EMI calculator ---------- */
export function emi(v, lang = 'en') {
  const loan = v.amount, rate = v.rate / 100 / 12, n = v.years * 12;
  const payment = pmt(loan, rate, n);
  let bal = loan, totInt = 0, princPaid = 0;
  const ptsI = [], ptsP = [], lab = [];
  for (let m = 1; m <= n; m++) {
    const i = bal * rate;
    totInt += i;
    princPaid += payment - i;
    bal = Math.max(0, bal - (payment - i));
    if (m % 12 === 0 || m === n) {
      ptsI.push(round2(totInt));
      ptsP.push(round2(princPaid));
      lab.push(YR(lang) + Math.ceil(m / 12));
    }
  }
  return {
    outputs: [
      { label: L(lang, 'Monthly EMI'), value: fmt(payment), highlight: true },
      { label: L(lang, 'Principal amount'), value: fmt(loan) },
      { label: L(lang, 'Total interest'), value: fmt(totInt) },
      { label: L(lang, 'Total payment'), value: fmt(loan + totInt) },
    ],
    donut: { labels: [L(lang, 'Principal'), L(lang, 'Interest')], values: [loan, totInt], colors: ['#1e3a8a', '#38bdf8'] },
    line: null,
    stacked: {
      labels: lab,
      series: [
        { name: L(lang, 'Principal repaid'), values: ptsP, color: '#1e3a8a' },
        { name: L(lang, 'Interest paid'), values: ptsI, color: '#38bdf8' },
      ],
      title: L(lang, 'Cumulative principal vs interest paid'),
    },
  };
}

/* ---------- 5. Compound interest ---------- */
export function compound(v, lang = 'en') {
  const p = v.principal, rate = v.rate / 100, n = v.years;
  const f = { annually: 1, semiannually: 2, quarterly: 4, monthly: 12, daily: 365 }[v.freq] || 12;
  const add = v.monthlyAdd || 0;
  let bal = p, contrib = p;
  const pts = [], lab = [];
  for (let y = 1; y <= n; y++) {
    for (let k = 0; k < f; k++) {
      bal *= 1 + rate / f;
      if (f === 12) {
        bal += add;
        contrib += add;
      } else if (k === f - 1) {
        bal += add * 12;
        contrib += add * 12;
      }
    }
    pts.push(round2(bal));
    lab.push(YR(lang) + y);
  }
  const interest = bal - contrib;
  return {
    outputs: [
      { label: L(lang, 'Future value'), value: fmt(bal), highlight: true },
      { label: L(lang, 'Total contributions'), value: fmt(contrib) },
      { label: L(lang, 'Interest earned'), value: fmt(interest), highlight: true },
    ],
    donut: { labels: [L(lang, 'Contributions'), L(lang, 'Interest earned')], values: [contrib, interest], colors: ['#1e3a8a', '#22c55e'] },
    line: null,
    stacked: {
      labels: lab,
      series: [{ name: L(lang, 'Projected balance'), values: pts, color: '#1e3a8a' }],
      title: L(lang, 'Balance growth over time'),
    },
  };
}

/* ---------- 6. Savings goal ---------- */
export function savingsgoal(v, lang = 'en') {
  const goal = v.goal, rate = v.rate / 100 / 12, n = v.years * 12;
  const start = v.starting || 0;
  const need = goal - start * Math.pow(1 + rate, n);
  const dep = need <= 0 ? 0 : rate === 0 ? need / n : (need * rate) / (Math.pow(1 + rate, n) - 1);
  let bal = start, tot = start;
  const pts = [], lab = [];
  for (let m = 1; m <= n; m++) {
    bal = bal * (1 + rate) + dep;
    tot += dep;
    if (m % 12 === 0 || m === n) {
      pts.push(round2(bal));
      lab.push(YR(lang) + Math.ceil(m / 12));
    }
  }
  return {
    outputs: [
      { label: L(lang, 'Required monthly deposit'), value: fmt(dep), highlight: true },
      { label: L(lang, 'Total deposits'), value: fmt(tot) },
      { label: L(lang, 'Interest earned'), value: fmt(Math.max(0, bal - tot)) },
      { label: L(lang, 'Projected total'), value: fmt(bal) },
    ],
    donut: { labels: [L(lang, 'Your deposits'), L(lang, 'Interest earned')], values: [tot, Math.max(0, bal - tot)], colors: ['#1e3a8a', '#22c55e'] },
    line: { labels: lab, values: pts, title: L(lang, 'Projected savings over time') },
    stacked: null,
  };
}

/* ---------- 7. Debt payoff ---------- */
export function debtpayoff(v, lang = 'en') {
  const bal = v.balance, rate = v.rate / 100 / 12, pay = v.payment;
  const minI = bal * rate;
  if (pay <= minI) {
    return {
      outputs: [
        { label: L(lang, 'Payoff time'), value: lang === 'es' ? 'Nunca: el pago debe superar ' + fmt(minI) + '/mes de interés' : 'Never: payment must exceed ' + fmt(minI) + '/mo interest', highlight: true },
        { label: L(lang, 'Monthly payment'), value: fmt(pay) },
      ],
      donut: null, line: null, stacked: null, warn: true,
    };
  }
  let months = 0, totInt = 0, b = bal;
  const pts = [], lab = [];
  while (b > 0 && months < 1200) {
    const i = b * rate;
    totInt += i;
    b = b + i - pay;
    months++;
    if (months % 12 === 0) {
      pts.push(round2(Math.max(0, b)));
      lab.push(YR(lang) + months / 12);
    }
  }
  pts.push(0);
  lab.push(lang === 'es' ? 'Listo' : 'Done');
  const yrs = Math.floor(months / 12), mo = months % 12;
  return {
    outputs: [
      { label: L(lang, 'Debt-free in'), value: lang === 'es' ? yrs + ' años ' + mo + ' meses (' + months + ' pagos)' : yrs + ' yrs ' + mo + ' mos (' + months + ' payments)', highlight: true },
      { label: L(lang, 'Total interest'), value: fmt(totInt) },
      { label: L(lang, 'Total paid'), value: fmt(bal + totInt) },
      { label: L(lang, 'Monthly payment'), value: fmt(pay) },
    ],
    donut: { labels: [L(lang, 'Original debt'), L(lang, 'Interest paid')], values: [bal, totInt], colors: ['#1e3a8a', '#ef4444'] },
    line: { labels: lab, values: pts, title: L(lang, 'Remaining debt by year') },
    stacked: null,
  };
}

/* ---------- 8. Refinance ---------- */
export function refinance(v, lang = 'en') {
  const bal = v.balance;
  const r1 = v.oldRate / 100 / 12, r2 = v.newRate / 100 / 12;
  const rem = v.remainingYears * 12, term = v.newTermYears * 12, cost = v.closingCost;
  const oldPay = pmt(bal, r1, rem);
  const newPay = pmt(bal, r2, term);
  const save = oldPay - newPay;
  const breakeven = save > 0 ? cost / save : Infinity;
  const oldInt = oldPay * rem - bal, newInt = newPay * term - bal;
  const rec =
    lang === 'es'
      ? save > 0
        ? 'Refinanciar podría ahorrarte ' + fmt(save) + '/mes. Los costos de cierre se recuperan en ' +
          (isFinite(breakeven) ? Math.ceil(breakeven) + ' meses' : 'N/A') + '.'
        : 'Con estas condiciones el nuevo pago es más alto. No se recomienda refinanciar.'
      : save > 0
        ? 'Refinancing could save you ' + fmt(save) + '/mo. Closing costs break even in ' +
          (isFinite(breakeven) ? Math.ceil(breakeven) + ' months' : 'N/A') + '.'
        : 'At these terms the new payment is higher. Refinancing is not recommended.';
  return {
    outputs: [
      { label: L(lang, 'Current monthly payment'), value: fmt(oldPay) },
      { label: L(lang, 'New monthly payment'), value: fmt(newPay), highlight: true },
      { label: L(lang, 'Monthly savings'), value: fmt(Math.max(0, save)), highlight: true },
      { label: L(lang, 'Breakeven point'), value: isFinite(breakeven) ? Math.ceil(breakeven) + (lang === 'es' ? ' meses' : ' months') : 'N/A' },
      { label: L(lang, 'Old loan total interest'), value: fmt(oldInt) },
      { label: L(lang, 'New loan total interest'), value: fmt(newInt) },
      { label: L(lang, 'Lifetime interest savings'), value: fmt(Math.max(0, oldInt - newInt)) },
      { label: L(lang, 'Recommendation'), value: rec },
    ],
    donut: { labels: [L(lang, 'Old loan interest'), L(lang, 'New loan interest')], values: [oldInt, newInt], colors: ['#ef4444', '#22c55e'] },
    line: null,
    stacked: null,
  };
}

/* ---------- 9. Auto loan ---------- */
export function autoloan(v, lang = 'en') {
  const price = v.price, down = v.downPayment || 0, trade = v.tradeIn || 0;
  const loan = Math.max(0, price - down - trade);
  const rate = v.rate / 100 / 12, n = v.months;
  const pay = pmt(loan, rate, n);
  let bal = loan, totInt = 0;
  const pts = [], lab = [];
  for (let m = 1; m <= n; m++) {
    const i = bal * rate;
    totInt += i;
    bal = Math.max(0, bal - (pay - i));
    if (m % 12 === 0 || m === n) {
      pts.push(round2(bal));
      lab.push(YR(lang) + Math.ceil(m / 12));
    }
  }
  return {
    outputs: [
      { label: L(lang, 'Monthly payment'), value: fmt(pay), highlight: true },
      { label: L(lang, 'Loan amount'), value: fmt(loan) },
      { label: L(lang, 'Total interest'), value: fmt(totInt) },
      { label: L(lang, 'Total cost of vehicle'), value: fmt(price + totInt - trade) },
    ],
    donut: { labels: [L(lang, 'Vehicle (net)'), L(lang, 'Interest')], values: [loan, totInt], colors: ['#1e3a8a', '#38bdf8'] },
    line: { labels: lab, values: pts, title: L(lang, 'Remaining loan balance by year') },
    stacked: null,
  };
}

/* ---------- 10. Salary paycheck (US federal estimate, single filer, 2025 brackets) ---------- */
export function paycheck(v, lang = 'en') {
  const annual = v.salary;
  const freqN = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12 }[v.frequency] || 26;
  const stdDed = 15000; // 2025 single filer standard deduction (approx)
  const taxable = Math.max(0, annual - stdDed);
  const brackets = [
    [11925, 0.1], [48475, 0.12], [103350, 0.22], [197300, 0.24],
    [250525, 0.32], [626350, 0.35], [Infinity, 0.37],
  ];
  let tax = 0, prev = 0;
  for (const [cap, r] of brackets) {
    const inB = Math.min(taxable, cap) - prev;
    if (inB > 0) tax += inB * r;
    prev = cap;
    if (taxable <= cap) break;
  }
  const ssBase = Math.min(annual, 176100);
  const fica = ssBase * 0.062 + annual * 0.0145;
  const extraMed = annual > 200000 ? (annual - 200000) * 0.009 : 0;
  const state = annual * ((v.stateRate || 0) / 100);
  const net = annual - tax - fica - extraMed - state;
  return {
    outputs: [
      { label: L(lang, 'Net pay per paycheck'), value: fmt(net / freqN), highlight: true },
      { label: L(lang, 'Gross pay per paycheck'), value: fmt(annual / freqN) },
      { label: L(lang, 'Net annual take-home'), value: fmt(net), highlight: true },
      { label: L(lang, 'Federal income tax'), value: fmt(tax) },
      { label: L(lang, 'FICA (Social Security + Medicare)'), value: fmt(fica + extraMed) },
      { label: L(lang, 'State tax (flat estimate)'), value: fmt(state) },
      { label: L(lang, 'Effective tax rate'), value: (annual > 0 ? ((tax + fica + extraMed + state) / annual) * 100 : 0).toFixed(1) + '%' },
    ],
    donut: {
      labels: [L(lang, 'Take-home pay'), L(lang, 'Federal tax'), L(lang, 'FICA'), L(lang, 'State tax')],
      values: [net, tax, fica + extraMed, state],
      colors: ['#22c55e', '#1e3a8a', '#38bdf8', '#f59e0b'],
    },
    line: null,
    stacked: null,
    note: lang === 'es' ? 'Solo una estimación: usa los tramos federales de 2025 para declarante individual y una tasa estatal fija. La retención real depende de tu W-4, deducciones antes de impuestos e impuestos locales.' : 'Estimate only: uses single-filer 2025 federal brackets and a flat state rate. Actual withholding depends on your W-4, pre-tax deductions and local taxes.',
  };
}

/* ---------- 11. Credit card payoff ---------- */
export function creditcard(v, lang = 'en') {
  const bal = v.balance, rate = v.rate / 100 / 12, pay = v.payment;
  const minI = bal * rate;
  if (pay <= minI) {
    return {
      outputs: [
        { label: L(lang, 'Payoff time'), value: lang === 'es' ? 'Nunca: el pago debe superar ' + fmt(minI) + '/mes de interés' : 'Never: payment must exceed ' + fmt(minI) + '/mo interest', highlight: true },
        { label: L(lang, 'Monthly payment'), value: fmt(pay) },
      ],
      donut: null, line: null, stacked: null, warn: true,
    };
  }
  let months = 0, totInt = 0, b = bal;
  const pts = [], lab = [];
  while (b > 0 && months < 2400) {
    const i = b * rate;
    totInt += i;
    b = b + i - pay;
    months++;
    if (months % 12 === 0) {
      pts.push(round2(Math.max(0, b)));
      lab.push(YR(lang) + months / 12);
    }
  }
  pts.push(0);
  lab.push(lang === 'es' ? 'Listo' : 'Done');
  const yrs = Math.floor(months / 12), mo = months % 12;
  return {
    outputs: [
      { label: L(lang, 'Debt-free in'), value: lang === 'es' ? yrs + ' años ' + mo + ' meses (' + months + ' pagos)' : yrs + ' yrs ' + mo + ' mos (' + months + ' payments)', highlight: true },
      { label: L(lang, 'Total interest'), value: fmt(totInt) },
      { label: L(lang, 'Total paid'), value: fmt(bal + totInt) },
      { label: L(lang, 'Monthly payment'), value: fmt(pay) },
    ],
    donut: { labels: [L(lang, 'Card balance'), L(lang, 'Interest paid')], values: [bal, totInt], colors: ['#1e3a8a', '#ef4444'] },
    line: { labels: lab, values: pts, title: L(lang, 'Remaining balance by year') },
    stacked: null,
  };
}

/* ---------- 12. Retirement (401k) ---------- */
export function retirement(v, lang = 'en') {
  const bal = v.current || 0, contrib = v.monthly || 0;
  const rate = v.rate / 100 / 12, n = v.years * 12;
  const matchPct = (v.match || 0) / 100, matchCap = (v.matchCapPct || 0) / 100;
  const salary = v.salary || 0;
  const employer = salary > 0 && matchCap > 0 ? Math.min(contrib, (salary * matchCap) / 12) * matchPct : 0;
  const totalC = contrib + employer;
  const end = bal * Math.pow(1 + rate, n) + fvAnnuity(totalC, rate, n);
  const contributed = bal + totalC * n;
  const interest = end - contributed;
  const pts = [], lab = [];
  let b = bal;
  for (let y = 1; y <= v.years; y++) {
    for (let m = 0; m < 12; m++) {
      b = b * (1 + rate) + totalC;
    }
    pts.push(round2(b));
    lab.push(YR(lang) + y);
  }
  const contribSeries = lab.map((_, i) => round2(bal + totalC * 12 * (i + 1)));
  return {
    outputs: [
      { label: L(lang, 'Projected retirement value'), value: fmt(end), highlight: true },
      { label: L(lang, 'Total contributions'), value: fmt(contributed) },
      { label: L(lang, 'Investment growth'), value: fmt(interest), highlight: true },
      { label: L(lang, 'Employer match received'), value: fmt(employer * n) },
      { label: L(lang, 'Monthly contribution (with match)'), value: fmt(totalC) },
    ],
    donut: {
      labels: [L(lang, 'Your contributions'), L(lang, 'Employer match'), L(lang, 'Growth')],
      values: [bal + contrib * n, employer * n, interest],
      colors: ['#1e3a8a', '#38bdf8', '#22c55e'],
    },
    line: null,
    stacked: {
      labels: lab,
      series: [
        { name: L(lang, 'Total contributions'), values: contribSeries, color: '#1e3a8a' },
        { name: L(lang, 'Projected value'), values: pts, color: '#22c55e' },
      ],
      title: L(lang, 'Contributions vs projected growth'),
    },
  };
}

/* ---------- 13. Student loan ---------- */
export function studentloan(v, lang = 'en') {
  const loan = v.amount, rate = v.rate / 100 / 12, n = v.years * 12;
  const extra = v.extra || 0;
  const pay = pmt(loan, rate, n);
  let bal = loan, totInt = 0;
  const pts = [], lab = [];
  for (let m = 1; m <= n; m++) {
    const i = bal * rate;
    totInt += i;
    bal = Math.max(0, bal - (pay - i));
    if (m % 12 === 0 || m === n) {
      pts.push(round2(bal));
      lab.push(YR(lang) + Math.ceil(m / 12));
    }
  }
  let m2 = 0, int2 = totInt, saved = 0, b2 = loan;
  const totalPay = pay + extra;
  if (extra > 0 && totalPay > loan * rate) {
    int2 = 0; b2 = loan; m2 = 0;
    while (b2 > 0.01 && m2 < 1200) {
      const i = b2 * rate;
      int2 += i;
      b2 = b2 + i - totalPay;
      m2++;
    }
    saved = Math.max(0, totInt - int2);
  }
  const yrs2 = Math.floor(m2 / 12), mo2 = m2 % 12;
  return {
    outputs: [
      { label: L(lang, 'Standard monthly payment'), value: fmt(pay), highlight: true },
      { label: L(lang, 'Total interest'), value: fmt(totInt) },
      { label: L(lang, 'Total repayment'), value: fmt(loan + totInt) },
      { label: L(lang, 'Extra monthly payment'), value: fmt(extra) },
      { label: L(lang, 'Payoff with extra payments'), value: extra > 0 && totalPay > loan * rate ? (lang === 'es' ? yrs2 + ' años, ' + mo2 + ' meses' : yrs2 + ' yrs, ' + mo2 + ' mos') : '-', highlight: extra > 0 },
      { label: L(lang, 'Interest saved with extra'), value: extra > 0 ? fmt(saved) : '-' },
    ],
    donut: { labels: [L(lang, 'Principal'), L(lang, 'Interest')], values: [loan, totInt], colors: ['#1e3a8a', '#38bdf8'] },
    line: { labels: lab, values: pts, title: L(lang, 'Remaining balance by year') },
    stacked: null,
  };
}

/* ---------- 14. Net worth ---------- */
export function networth(v, lang = 'en') {
  const cash = v.cash || 0, invest = v.investments || 0, real = v.realEstate || 0;
  const retire = v.retirement || 0, otherA = v.otherAssets || 0;
  const mort = v.mortgage || 0, stud = v.studentLoans || 0, cards = v.creditCards || 0;
  const car = v.carLoans || 0, otherD = v.otherDebts || 0;
  const assets = cash + invest + real + retire + otherA;
  const liab = mort + stud + cards + car + otherD;
  const net = assets - liab;
  return {
    outputs: [
      { label: L(lang, 'Net worth'), value: fmt(net), highlight: true },
      { label: L(lang, 'Total assets'), value: fmt(assets) },
      { label: L(lang, 'Total liabilities'), value: fmt(liab) },
      { label: L(lang, 'Cash & savings'), value: fmt(cash) },
      { label: L(lang, 'Investments'), value: fmt(invest) },
      { label: L(lang, 'Real estate'), value: fmt(real) },
      { label: L(lang, 'Retirement accounts'), value: fmt(retire) },
      { label: L(lang, 'Other assets'), value: fmt(otherA) },
      { label: L(lang, 'Debt-to-asset ratio'), value: assets > 0 ? round2((liab / assets) * 100) + '%' : 'N/A' },
    ],
    donut: { labels: [L(lang, 'Assets'), L(lang, 'Liabilities')], values: [assets, Math.max(0, liab)], colors: ['#22c55e', '#ef4444'] },
    line: null,
    stacked: null,
  };
}

/* ---------- 15. Budget (50/30/20 rule) ---------- */
export function budget(v, lang = 'en') {
  const income = v.income || 0;
  const needT = income * 0.5, wantT = income * 0.3, saveT = income * 0.2;
  const needs = v.needs || 0, wants = v.wants || 0, save = v.savings || 0;
  const dNeed = needT - needs, dWant = wantT - wants, dSave = save - saveT;
  const onTrack = dNeed >= 0 && dWant >= 0 && dSave >= 0;
  const status =
    lang === 'es'
      ? onTrack
        ? 'Vas bien: tu gasto está dentro de la regla 50/30/20.'
        : 'Ajusta: alguna categoría supera su límite. Revisa las diferencias abajo.'
      : onTrack
        ? 'On track: your spending fits the 50/30/20 rule.'
        : 'Needs attention: a category is over its limit. Check the differences below.';
  return {
    outputs: [
      { label: L(lang, 'Monthly take-home income'), value: fmt(income), highlight: true },
      { label: L(lang, 'Needs budget (50%)'), value: fmt(needT) },
      { label: L(lang, 'Wants budget (30%)'), value: fmt(wantT) },
      { label: L(lang, 'Savings target (20%)'), value: fmt(saveT) },
      { label: L(lang, 'Your needs spending'), value: fmt(needs) },
      { label: L(lang, 'Your wants spending'), value: fmt(wants) },
      { label: L(lang, 'Your savings'), value: fmt(save) },
      { label: L(lang, 'Needs difference'), value: (dNeed >= 0 ? '+' : '') + fmt(dNeed).replace('$-', '-$') },
      { label: L(lang, 'Wants difference'), value: (dWant >= 0 ? '+' : '') + fmt(dWant).replace('$-', '-$') },
      { label: L(lang, 'Savings difference'), value: (dSave >= 0 ? '+' : '') + fmt(dSave).replace('$-', '-$') },
      { label: L(lang, 'Budget status'), value: status, highlight: true },
    ],
    donut: {
      labels: [L(lang, 'Needs'), L(lang, 'Wants'), L(lang, 'Savings')],
      values: [needs, wants, save],
      colors: ['#1e3a8a', '#38bdf8', '#22c55e'],
    },
    line: null,
    stacked: null,
  };
}

/* ---------- 16. Emergency fund ---------- */
export function emergencyfund(v, lang = 'en') {
  const exp = v.expenses || 0, months = v.months || 6;
  const target = exp * months;
  const current = v.current || 0, monthly = v.monthly || 0;
  const gap = Math.max(0, target - current);
  const coverage = exp > 0 ? round2(current / exp) : 0;
  let monthsTo;
  if (gap <= 0) monthsTo = 0;
  else if (monthly > 0) monthsTo = Math.ceil(gap / monthly);
  else monthsTo = Infinity;
  const pts = [], lab = [];
  if (monthly > 0 && gap > 0) {
    let b = current;
    for (let m = 1; m <= Math.min(monthsTo, 120); m++) {
      b += monthly;
      if (m % 3 === 0 || m === monthsTo) {
        pts.push(round2(Math.min(b, target)));
        lab.push((lang === 'es' ? 'Mes ' : 'Mo ') + m);
      }
    }
  }
  return {
    outputs: [
      { label: L(lang, 'Target fund size'), value: fmt(target), highlight: true },
      { label: L(lang, 'Monthly expenses'), value: fmt(exp) },
      { label: L(lang, 'Coverage (months)'), value: coverage + (lang === 'es' ? ' meses' : ' months') },
      { label: L(lang, 'Current savings'), value: fmt(current) },
      { label: L(lang, 'Remaining to save'), value: fmt(gap) },
      { label: L(lang, 'Monthly savings amount'), value: fmt(monthly) },
      { label: L(lang, 'Months to reach goal'), value: isFinite(monthsTo) ? String(monthsTo) : (lang === 'es' ? 'Nunca sin ahorro mensual' : 'Never without monthly savings'), highlight: true },
    ],
    donut: { labels: [L(lang, 'Current savings'), L(lang, 'Remaining to save')], values: [current, gap], colors: ['#22c55e', '#e2e8f0'] },
    line: pts.length ? { labels: lab, values: pts, title: L(lang, 'Projected savings over time') } : null,
    stacked: null,
  };
}

/* ---------- 17. Inflation ---------- */
export function inflation(v, lang = 'en') {
  const amount = v.amount, rate = v.rate / 100, years = v.years;
  const future = amount * Math.pow(1 + rate, years);
  const todayVal = amount / Math.pow(1 + rate, years);
  const cumPct = (Math.pow(1 + rate, years) - 1) * 100;
  const pts = [], lab = [];
  for (let y = 0; y <= Math.min(years, 50); y++) {
    pts.push(round2(amount * Math.pow(1 + rate, y)));
    lab.push(YR(lang) + y);
  }
  return {
    outputs: [
      { label: L(lang, 'Amount today'), value: fmt(amount), highlight: true },
      { label: L(lang, 'Future cost'), value: fmt(future), highlight: true },
      { label: L(lang, 'Purchasing power today'), value: fmt(todayVal) },
      { label: L(lang, 'Cumulative inflation'), value: round2(cumPct) + '%' },
    ],
    donut: null,
    line: { labels: lab, values: pts, title: L(lang, 'Cost growth over time') },
    stacked: null,
  };
}

/* ---------- 18. ROI calculator ---------- */
export function roi(v, lang = 'en') {
  const initial = v.initial, final = v.final, years = v.years || 1;
  const gain = final - initial;
  const totalPct = initial > 0 ? (gain / initial) * 100 : 0;
  const ann = initial > 0 && years > 0 ? (Math.pow(final / initial, 1 / years) - 1) * 100 : 0;
  const pts = [], lab = [];
  for (let y = 0; y <= Math.min(years, 40); y++) {
    pts.push(round2(initial * Math.pow(1 + ann / 100, y)));
    lab.push(YR(lang) + y);
  }
  return {
    outputs: [
      { label: L(lang, 'Total ROI'), value: round2(totalPct) + '%', highlight: true },
      { label: L(lang, 'Annualized return'), value: round2(ann) + '%', highlight: true },
      { label: L(lang, 'Initial investment'), value: fmt(initial) },
      { label: L(lang, 'Final value'), value: fmt(final) },
      { label: L(lang, 'Total gain'), value: fmt(gain) },
      { label: L(lang, 'Investment period'), value: years + (lang === 'es' ? ' años' : ' years') },
    ],
    donut: { labels: [L(lang, 'Initial investment'), L(lang, 'Total gain')], values: [initial, Math.max(0, gain)], colors: ['#1e3a8a', '#22c55e'] },
    line: { labels: lab, values: pts, title: L(lang, 'Balance growth over time') },
    stacked: null,
  };
}

/* ---------- 19. College savings ---------- */
export function collegesavings(v, lang = 'en') {
  const costNow = v.costNow, years = v.yearsUntil, infl = v.inflation / 100;
  const futureAnnual = costNow * Math.pow(1 + infl, years);
  const futureTotal = futureAnnual * 4;
  const r = v.rate / 100 / 12, n = years * 12;
  const current = v.current || 0, monthly = v.monthly || 0;
  const grownCurrent = current * Math.pow(1 + r, n);
  const grownMonthly = fvAnnuity(monthly, r, n);
  const projected = grownCurrent + grownMonthly;
  const shortfall = Math.max(0, futureTotal - projected);
  const needMonthly = shortfall > 0 ? (r === 0 ? shortfall / n : (shortfall * r) / (Math.pow(1 + r, n) - 1)) : 0;
  const pts = [], lab = [];
  let b = current;
  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) b = b * (1 + r) + monthly;
    pts.push(round2(b));
    lab.push(YR(lang) + y);
  }
  return {
    outputs: [
      { label: L(lang, 'Projected 4-year college cost'), value: fmt(futureTotal), highlight: true },
      { label: L(lang, 'College cost today (annual)'), value: fmt(costNow) },
      { label: L(lang, 'Years until college'), value: String(years) },
      { label: L(lang, 'Current college savings'), value: fmt(current) },
      { label: L(lang, 'Projected savings at college'), value: fmt(projected) },
      { label: L(lang, 'Shortfall'), value: fmt(shortfall), highlight: shortfall > 0 },
      { label: L(lang, 'Monthly contribution needed'), value: fmt(needMonthly + monthly) },
    ],
    donut: { labels: [L(lang, 'Projected savings at college'), L(lang, 'Shortfall')], values: [Math.min(projected, futureTotal), shortfall], colors: ['#1e3a8a', '#f59e0b'] },
    line: { labels: lab, values: pts, title: L(lang, 'Projected savings over time') },
    stacked: null,
    note: lang === 'es' ? 'Estimación: supone 4 años de universidad con la inflación aplicada al costo actual. Los costos reales varían por institución.' : 'Estimate: assumes 4 years of college with inflation applied to today\'s cost. Actual costs vary by school.',
  };
}

/* ---------- 20. Debt-to-income ratio ---------- */
export function dti(v, lang = 'en') {
  const income = v.income || 0;
  const housing = v.housing || 0, car = v.car || 0, student = v.student || 0;
  const cards = v.cards || 0, other = v.other || 0;
  const total = housing + car + student + cards + other;
  const ratio = income > 0 ? (total / income) * 100 : 0;
  const hRatio = income > 0 ? (housing / income) * 100 : 0;
  let rating, color;
  if (ratio < 20) { rating = lang === 'es' ? 'Excelente' : 'Excellent'; color = '#22c55e'; }
  else if (ratio <= 35) { rating = lang === 'es' ? 'Bueno' : 'Good'; color = '#84cc16'; }
  else if (ratio <= 43) { rating = lang === 'es' ? 'Aceptable (límite hipotecario)' : 'Acceptable (mortgage limit)'; color = '#f59e0b'; }
  else if (ratio <= 50) { rating = lang === 'es' ? 'Alto' : 'High'; color = '#f97316'; }
  else { rating = lang === 'es' ? 'Crítico' : 'Critical'; color = '#ef4444'; }
  return {
    outputs: [
      { label: L(lang, 'DTI ratio'), value: round2(ratio) + '%', highlight: true },
      { label: L(lang, 'DTI rating'), value: rating, highlight: true },
      { label: L(lang, 'Gross monthly income'), value: fmt(income) },
      { label: L(lang, 'Total monthly debts'), value: fmt(total) },
      { label: L(lang, 'Housing DTI'), value: round2(hRatio) + '%' },
    ],
    donut: {
      labels: [L(lang, 'Total monthly debts'), L(lang, 'Remaining income')],
      values: [total, Math.max(0, income - total)],
      colors: [color, '#e2e8f0'],
    },
    line: null,
    stacked: null,
    note: lang === 'es' ? 'La mayoría de los prestamistas hipotecarios prefieren un DTI de 43% o menos (préstamo calificado).' : 'Most mortgage lenders prefer a DTI of 43% or less (qualified mortgage).',
  };
}

/* ---------- 21. Salary to hourly ---------- */
export function salaryhourly(v, lang = 'en') {
  const hours = v.hours || 40, weeks = v.weeks || 52;
  const divisor = hours * weeks;
  let annual, hourly;
  if (v.mode === 'hourly') {
    hourly = v.amount;
    annual = hourly * divisor;
  } else {
    annual = v.amount;
    hourly = divisor > 0 ? annual / divisor : 0;
  }
  return {
    outputs: [
      { label: L(lang, 'Equivalent hourly rate'), value: '$' + round2(hourly).toLocaleString('en-US', { minimumFractionDigits: 2 }), highlight: true },
      { label: L(lang, 'Equivalent annual salary'), value: fmt(annual), highlight: true },
      { label: L(lang, 'Equivalent monthly pay'), value: fmt(annual / 12) },
      { label: L(lang, 'Equivalent weekly pay'), value: fmt(annual / 52) },
      { label: L(lang, 'Hours per week'), value: String(hours) },
      { label: L(lang, 'Weeks per year'), value: String(weeks) },
    ],
    donut: null,
    line: null,
    stacked: null,
    note: lang === 'es' ? 'Conversión directa sin impuestos ni beneficios. El pago real depende de deducciones e impuestos.' : 'Straight conversion before taxes and benefits. Actual take-home depends on deductions and taxes.',
  };
}

/* ---------- 22. Car affordability ---------- */
export function carafford(v, lang = 'en') {
  const income = v.income || 0;
  const carBudget = income * 0.15;
  const down = v.down || 0, trade = v.trade || 0;
  const r = v.rate / 100 / 12, n = v.months || 60;
  const maxLoan = r === 0 ? carBudget * n : (carBudget * (1 - Math.pow(1 + r, -n))) / r;
  const maxPrice = maxLoan + down + trade;
  const pay = pmt(maxLoan, r, n);
  const totInt = pay * n - maxLoan;
  return {
    outputs: [
      { label: L(lang, 'Max affordable car price'), value: fmt(maxPrice), highlight: true },
      { label: L(lang, 'Monthly car budget (15%)'), value: fmt(carBudget), highlight: true },
      { label: L(lang, 'Max loan amount'), value: fmt(maxLoan) },
      { label: L(lang, 'Down payment'), value: fmt(down) },
      { label: L(lang, 'Trade-in value'), value: fmt(trade) },
      { label: L(lang, 'Estimated monthly payment'), value: fmt(pay) },
      { label: L(lang, 'Total interest'), value: fmt(totInt) },
    ],
    donut: { labels: [L(lang, 'Down payment'), L(lang, 'Trade-in value'), L(lang, 'Max loan amount')], values: [down, trade, maxLoan], colors: ['#22c55e', '#38bdf8', '#1e3a8a'] },
    line: null,
    stacked: null,
    note: lang === 'es' ? 'Regla 20/4/10: 20% de pago inicial, plazo máximo de 4 años y costos totales del auto por debajo del 10–15% del ingreso neto.' : 'The 20/4/10 rule: 20% down, max 4-year term, and total car costs under 10–15% of take-home pay.',
  };
}

/* ---------- 23. Rent vs buy ---------- */
export function rentvsbuy(v, lang = 'en') {
  const price = v.price, downPct = (v.downPct || 20) / 100;
  const down = price * downPct, loan = price - down;
  const r = v.rate / 100 / 12, n = v.years * 12;
  const pi = pmt(loan, r, n);
  const taxM = (v.tax || 0) / 12, insM = (v.insurance || 0) / 12;
  const piti = pi + taxM + insM;
  const stay = v.stayYears || 7, stayM = stay * 12;
  const closing = price * 0.02;
  const maint = price * ((v.maintPct || 1) / 100) * stay;
  const cashOut = down + closing + piti * stayM + maint;
  let bal = loan;
  for (let m = 1; m <= Math.min(stayM, n); m++) {
    const i = bal * r;
    bal = Math.max(0, bal - (pi - i));
  }
  const fv = price * Math.pow(1 + (v.appreciation || 3) / 100, stay);
  const proceeds = fv * 0.94 - bal;
  const netBuy = cashOut - proceeds;
  let rentCost = 0;
  const rentPts = [], buyPts = [], lab = [];
  let cumRent = 0, cumBuy = down + closing;
  let bBal = loan;
  for (let y = 1; y <= stay; y++) {
    const yrRent = v.rent * 12 * Math.pow(1 + (v.rentInc || 3) / 100, y - 1);
    cumRent += yrRent;
    rentPts.push(round2(cumRent));
    for (let m = 0; m < 12; m++) {
      const i = bBal * r;
      bBal = Math.max(0, bBal - (pi - i));
    }
    cumBuy += piti * 12 + price * ((v.maintPct || 1) / 100);
    const fvY = price * Math.pow(1 + (v.appreciation || 3) / 100, y);
    buyPts.push(round2(cumBuy - (fvY * 0.94 - bBal)));
    lab.push(YR(lang) + y);
    rentCost = cumRent;
  }
  const diff = Math.abs(netBuy - rentCost);
  const buyWins = netBuy < rentCost;
  const verdict =
    lang === 'es'
      ? buyWins
        ? 'Comprar sale más barato por ' + fmt(diff) + ' en ' + stay + ' años.'
        : 'Rentar sale más barato por ' + fmt(diff) + ' en ' + stay + ' años.'
      : buyWins
        ? 'Buying is cheaper by ' + fmt(diff) + ' over ' + stay + ' years.'
        : 'Renting is cheaper by ' + fmt(diff) + ' over ' + stay + ' years.';
  return {
    outputs: [
      { label: L(lang, 'Cheaper option'), value: buyWins ? (lang === 'es' ? 'Comprar' : 'Buying') : (lang === 'es' ? 'Rentar' : 'Renting'), highlight: true },
      { label: L(lang, 'Difference'), value: fmt(diff), highlight: true },
      { label: L(lang, 'Total cost of buying'), value: fmt(netBuy) },
      { label: L(lang, 'Total cost of renting'), value: fmt(rentCost) },
      { label: L(lang, 'Monthly rent'), value: fmt(v.rent) },
      { label: L(lang, 'Home price'), value: fmt(price) },
      { label: L(lang, 'Years staying'), value: String(stay) },
    ],
    donut: null,
    line: null,
    stacked: {
      labels: lab,
      series: [
        { name: L(lang, 'Total cost of renting'), values: rentPts, color: '#f59e0b' },
        { name: L(lang, 'Total cost of buying'), values: buyPts, color: '#1e3a8a' },
      ],
      title: L(lang, 'Total cost of renting'),
    },
    note: (lang === 'es' ? 'Supone 2% de costos de cierre y 6% de costos de venta. ' : 'Assumes 2% closing costs and 6% selling costs. ') + verdict,
  };
}

/* ---------- 24. Home equity / HELOC ---------- */
export function homeequity(v, lang = 'en') {
  const value = v.value, balance = v.balance || 0;
  const equity = Math.max(0, value - balance);
  const ltv = value > 0 ? (balance / value) * 100 : 0;
  const maxLine = Math.max(0, value * 0.8 - balance);
  const draw = Math.min(v.draw || 0, maxLine);
  const r = v.rate / 100 / 12, n = (v.termYears || 15) * 12;
  const pay = draw > 0 ? pmt(draw, r, n) : 0;
  return {
    outputs: [
      { label: L(lang, 'Home equity'), value: fmt(equity), highlight: true },
      { label: L(lang, 'Available to borrow'), value: fmt(maxLine), highlight: true },
      { label: L(lang, 'Home price'), value: fmt(value) },
      { label: L(lang, 'Mortgage balance'), value: fmt(balance) },
      { label: L(lang, 'Loan-to-value (LTV)'), value: round2(ltv) + '%' },
      { label: L(lang, 'Max HELOC amount (80% CLTV)'), value: fmt(maxLine) },
      { label: L(lang, 'Estimated HELOC payment'), value: fmt(pay) },
    ],
    donut: { labels: [L(lang, 'Home equity'), L(lang, 'Mortgage balance')], values: [equity, balance], colors: ['#22c55e', '#1e3a8a'] },
    line: null,
    stacked: null,
    note: lang === 'es' ? 'La mayoría de los prestamistas limitan el préstamo total al 80% del valor de la vivienda (CLTV).' : 'Most lenders cap total borrowing at 80% of home value (CLTV).',
  };
}

/* ---------- 25. APR to APY converter ---------- */
export function aprapy(v, lang = 'en') {
  const n = v.compounding || 12;
  const rate = v.rate / 100;
  let outLabel, outVal;
  if (v.mode === 'apy2apr') {
    const apr = n * (Math.pow(1 + rate, 1 / n) - 1);
    outLabel = L(lang, 'Converted APR');
    outVal = round2(apr * 100) + '%';
  } else {
    const apy = Math.pow(1 + rate / n, n) - 1;
    outLabel = L(lang, 'Converted APY');
    outVal = round2(apy * 100) + '%';
  }
  return {
    outputs: [
      { label: outLabel, value: outVal, highlight: true },
      { label: v.mode === 'apy2apr' ? 'APY' : 'APR', value: round2(v.rate) + '%' },
      { label: L(lang, 'Compounding periods per year'), value: String(n) },
    ],
    donut: null,
    line: null,
    stacked: null,
    note: lang === 'es' ? 'APR es la tasa nominal; APY incluye la capitalización y refleja el rendimiento real.' : 'APR is the nominal rate; APY includes compounding and reflects the true yield.',
  };
}

/* ---------- 26. Tip calculator ---------- */
export function tip(v, lang = 'en') {
  const bill = v.bill, pct = v.tipPct || 18, people = Math.max(1, v.people || 1);
  const tipAmt = (bill * pct) / 100;
  const total = bill + tipAmt;
  return {
    outputs: [
      { label: L(lang, 'Tip amount'), value: fmt(tipAmt), highlight: true },
      { label: L(lang, 'Total with tip'), value: fmt(total), highlight: true },
      { label: L(lang, 'Bill amount'), value: fmt(bill) },
      { label: L(lang, 'Tip percentage'), value: pct + '%' },
      { label: L(lang, 'Per person'), value: fmt(total / people) },
      { label: L(lang, 'Number of people'), value: String(people) },
    ],
    donut: { labels: [L(lang, 'Bill amount'), L(lang, 'Tip amount')], values: [bill, tipAmt], colors: ['#1e3a8a', '#22c55e'] },
    line: null,
    stacked: null,
  };
}

/* ---------- 27. Overtime pay ---------- */
export function overtime(v, lang = 'en') {
  const rate = v.rate, regH = v.regHours || 40, otH = v.otHours || 0;
  const mult = v.multiplier || 1.5;
  const regPay = rate * regH;
  const otRate = rate * mult;
  const otPay = otRate * otH;
  const total = regPay + otPay;
  return {
    outputs: [
      { label: L(lang, 'Total weekly pay'), value: fmt(total), highlight: true },
      { label: L(lang, 'Regular pay'), value: fmt(regPay) },
      { label: L(lang, 'Overtime pay'), value: fmt(otPay) },
      { label: L(lang, 'Hourly rate'), value: fmt(rate) },
      { label: L(lang, 'Overtime rate'), value: fmt(otRate) },
      { label: L(lang, 'Regular hours'), value: String(regH) },
      { label: L(lang, 'Overtime hours'), value: String(otH) },
      { label: L(lang, 'Total annual pay'), value: fmt(total * 52) },
    ],
    donut: { labels: [L(lang, 'Regular pay'), L(lang, 'Overtime pay')], values: [regPay, otPay], colors: ['#1e3a8a', '#f59e0b'] },
    line: null,
    stacked: null,
    note: lang === 'es' ? 'La ley federal (FLSA) exige 1.5× la tarifa regular por horas sobre 40/semana para empleados no exentos.' : 'Federal law (FLSA) requires 1.5× the regular rate for hours over 40/week for non-exempt employees.',
  };
}

/* ---------- 28. 401(k) max-out planner ---------- */
export function k401(v, lang = 'en') {
  const salary = v.salary, contribPct = (v.contribPct || 0) / 100;
  const employee = salary * contribPct;
  const matchPct = (v.matchPct || 0) / 100, capPct = (v.matchCap || 0) / 100;
  const employer = salary > 0 && capPct > 0 ? Math.min(employee, salary * capPct) * matchPct : 0;
  const totalAnnual = employee + employer;
  const IRS = 24500; // 2026 elective deferral limit
  const over = Math.max(0, employee - IRS);
  const taxSave = employee * ((v.marginalRate || 22) / 100);
  const years = Math.max(0, (v.retireAge || 65) - (v.age || 30));
  const r = v.rate / 100 / 12, n = years * 12;
  const current = v.current || 0;
  const projected = current * Math.pow(1 + r, n) + fvAnnuity(totalAnnual / 12, r, n);
  const pts = [], lab = [];
  let b = current;
  for (let y = 1; y <= Math.min(years, 50); y++) {
    for (let m = 0; m < 12; m++) b = b * (1 + r) + totalAnnual / 12;
    pts.push(round2(b));
    lab.push(YR(lang) + y);
  }
  return {
    outputs: [
      { label: L(lang, 'Employee annual contribution'), value: fmt(employee), highlight: true },
      { label: L(lang, 'Employer annual match'), value: fmt(employer) },
      { label: L(lang, 'Total annual contribution'), value: fmt(totalAnnual), highlight: true },
      { label: L(lang, 'Tax savings (est.)'), value: fmt(taxSave) },
      { label: L(lang, 'IRS limit 2026'), value: fmt(IRS) },
      { label: L(lang, 'Over the limit by'), value: fmt(over) },
      { label: L(lang, 'Projected value at retirement'), value: fmt(projected) },
    ],
    donut: {
      labels: [L(lang, 'Employee annual contribution'), L(lang, 'Employer annual match')],
      values: [employee, employer],
      colors: ['#1e3a8a', '#38bdf8'],
    },
    line: pts.length ? { labels: lab, values: pts, title: L(lang, 'Projected value') } : null,
    stacked: null,
    note: lang === 'es' ? 'Límite de aporte electivo del IRS para 2026: $24,500 (menores de 50). El aporte del empleador no cuenta para este límite.' : 'IRS 2026 elective deferral limit: $24,500 (under 50). Employer match does not count toward this limit.',
  };
}

/* ---------- 29. High-yield savings ---------- */
export function savingsapy(v, lang = 'en') {
  const dep = v.deposit, apy = v.apy / 100, reg = (v.regApy || 0.5) / 100;
  const monthly = v.monthly || 0, years = v.years;
  const n = years * 12, rh = apy / 12, rr = reg / 12;
  let bH = dep, bR = dep, cH = dep, cR = dep;
  const ptsH = [], ptsR = [], lab = [];
  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      bH = bH * (1 + rh) + monthly;
      bR = bR * (1 + rr) + monthly;
    }
    cH += monthly * 12;
    cR += monthly * 12;
    ptsH.push(round2(bH));
    ptsR.push(round2(bR));
    lab.push(YR(lang) + y);
  }
  const intH = bH - cH, intR = bR - cR;
  return {
    outputs: [
      { label: L(lang, 'Future value'), value: fmt(bH), highlight: true },
      { label: L(lang, 'Interest earned (high-yield)'), value: fmt(intH), highlight: true },
      { label: L(lang, 'High-yield APY'), value: v.apy + '%' },
      { label: L(lang, 'Regular account APY'), value: (v.regApy || 0.5) + '%' },
      { label: L(lang, 'Interest earned (regular)'), value: fmt(intR) },
      { label: L(lang, 'Extra earned vs regular'), value: fmt(Math.max(0, intH - intR)) },
      { label: L(lang, 'Total contributions'), value: fmt(cH) },
    ],
    donut: { labels: [L(lang, 'Total contributions'), L(lang, 'Interest earned (high-yield)')], values: [cH, Math.max(0, intH)], colors: ['#1e3a8a', '#22c55e'] },
    line: null,
    stacked: {
      labels: lab,
      series: [
        { name: L(lang, 'High-yield APY'), values: ptsH, color: '#22c55e' },
        { name: L(lang, 'Regular account APY'), values: ptsR, color: '#94a3b8' },
      ],
      title: L(lang, 'Balance growth over time'),
    },
  };
}

/* ---------- 30. Capital gains tax ---------- */
export function capitalgains(v, lang = 'en') {
  const buy = v.buy, sell = v.sell;
  const gain = sell - buy;
  const income = v.income || 0;
  let rate, rateLabel;
  if (v.holding === 'short') {
    rate = (v.marginalRate || 22) / 100;
    rateLabel = (v.marginalRate || 22) + '% ' + (lang === 'es' ? '(ingreso ordinario)' : '(ordinary income)');
  } else {
    if (gain <= 0) rate = 0;
    else if (income <= 48350) rate = 0;
    else if (income <= 533400) rate = 0.15;
    else rate = 0.2;
    rateLabel = Math.round(rate * 100) + '% ' + (lang === 'es' ? '(largo plazo)' : '(long-term)');
  }
  const tax = Math.max(0, gain) * rate;
  const net = gain - tax;
  return {
    outputs: [
      { label: L(lang, 'Capital gain'), value: fmt(gain), highlight: true },
      { label: L(lang, 'Tax owed'), value: fmt(tax), highlight: true },
      { label: L(lang, 'Net proceeds'), value: fmt(net) },
      { label: L(lang, 'Purchase price'), value: fmt(buy) },
      { label: L(lang, 'Sale price'), value: fmt(sell) },
      { label: L(lang, 'Holding period'), value: v.holding === 'short' ? L(lang, 'Short-term') : L(lang, 'Long-term') },
      { label: L(lang, 'Tax rate applied'), value: rateLabel },
    ],
    donut: { labels: [L(lang, 'Net proceeds'), L(lang, 'Tax owed')], values: [Math.max(0, net), tax], colors: ['#22c55e', '#ef4444'] },
    line: null,
    stacked: null,
    note: lang === 'es'
      ? 'Usa tramos federales 2025 para declarante individual (0% hasta $48,350; 15% hasta $533,400; 20% más). Las ganancias a corto plazo se gravan como ingreso ordinario. No incluye impuestos estatales.'
      : 'Uses 2025 federal single-filer brackets (0% to $48,350; 15% to $533,400; 20% above). Short-term gains are taxed as ordinary income. Excludes state taxes.',
  };
}

/* ---------- 31. Loan comparison ---------- */
export function loancompare(v, lang = 'en') {
  const amt = v.amount;
  const rA = v.rateA / 100 / 12, nA = v.yearsA * 12;
  const rB = v.rateB / 100 / 12, nB = v.yearsB * 12;
  const payA = pmt(amt, rA, nA), payB = pmt(amt, rB, nB);
  const feeA = v.feeA || 0, feeB = v.feeB || 0;
  const intA = payA * nA - amt, intB = payB * nB - amt;
  const totA = amt + intA + feeA, totB = amt + intB + feeB;
  const better = totA <= totB ? 'A' : 'B';
  const diffPay = Math.abs(payA - payB), diffInt = Math.abs(intA - intB);
  const balA = [], balB = [], lab = [];
  let bA = amt, bB = amt;
  const maxN = Math.max(nA, nB);
  for (let m = 1; m <= maxN; m++) {
    if (m <= nA) { const i = bA * rA; bA = Math.max(0, bA - (payA - i)); }
    if (m <= nB) { const i = bB * rB; bB = Math.max(0, bB - (payB - i)); }
    if (m % 12 === 0 || m === maxN) {
      balA.push(round2(bA));
      balB.push(round2(bB));
      lab.push(YR(lang) + Math.ceil(m / 12));
    }
  }
  return {
    outputs: [
      { label: L(lang, 'Better option'), value: (lang === 'es' ? 'Préstamo ' : 'Loan ') + better, highlight: true },
      { label: L(lang, 'Loan A') + ' - ' + L(lang, 'Monthly payment'), value: fmt(payA) },
      { label: L(lang, 'Loan B') + ' - ' + L(lang, 'Monthly payment'), value: fmt(payB) },
      { label: L(lang, 'Loan A') + ' - ' + L(lang, 'Total interest'), value: fmt(intA) },
      { label: L(lang, 'Loan B') + ' - ' + L(lang, 'Total interest'), value: fmt(intB) },
      { label: L(lang, 'Payment difference'), value: fmt(diffPay) },
      { label: L(lang, 'Interest difference'), value: fmt(diffInt), highlight: true },
    ],
    donut: {
      labels: [L(lang, 'Loan A') + ' ' + L(lang, 'Total interest'), L(lang, 'Loan B') + ' ' + L(lang, 'Total interest')],
      values: [intA, intB],
      colors: ['#1e3a8a', '#38bdf8'],
    },
    line: null,
    stacked: {
      labels: lab,
      series: [
        { name: L(lang, 'Loan A'), values: balA, color: '#1e3a8a' },
        { name: L(lang, 'Loan B'), values: balB, color: '#38bdf8' },
      ],
      title: L(lang, 'Remaining balance by year'),
    },
  };
}

/* ---------- 32. Paycheck breakdown ---------- */
export function paycheckdetail(v, lang = 'en') {
  const gross = v.gross, pre = v.pretax || 0;
  const taxRate = (v.taxRate || 22) / 100;
  const post = v.posttax || 0;
  const net = Math.max(0, (gross - pre) * (1 - taxRate) - post);
  const bills = v.bills || 0, save = v.savings || 0, debt = v.debt || 0, spend = v.spending || 0;
  const alloc = bills + save + debt + spend;
  const unalloc = net - alloc;
  const pct = (x) => (net > 0 ? round2((x / net) * 100) + '%' : 'N/A');
  return {
    outputs: [
      { label: L(lang, 'Net pay'), value: fmt(net), highlight: true },
      { label: L(lang, 'Gross pay'), value: fmt(gross) },
      { label: L(lang, 'Pre-tax deductions'), value: fmt(pre) },
      { label: L(lang, 'Post-tax deductions'), value: fmt(post) },
      { label: L(lang, 'Bills') + ' (' + pct(bills) + ')', value: fmt(bills) },
      { label: L(lang, 'Your savings') + ' (' + pct(save) + ')', value: fmt(save) },
      { label: L(lang, 'Debt payments') + ' (' + pct(debt) + ')', value: fmt(debt) },
      { label: L(lang, 'Spending money') + ' (' + pct(spend) + ')', value: fmt(spend) },
      { label: L(lang, 'Unallocated'), value: fmt(unalloc), highlight: unalloc !== 0 },
    ],
    donut: {
      labels: [L(lang, 'Bills'), L(lang, 'Your savings'), L(lang, 'Debt payments'), L(lang, 'Spending money'), L(lang, 'Unallocated')],
      values: [bills, save, debt, spend, Math.max(0, unalloc)],
      colors: ['#1e3a8a', '#22c55e', '#ef4444', '#f59e0b', '#e2e8f0'],
    },
    line: null,
    stacked: null,
    note: lang === 'es' ? 'La tasa de impuestos es un estimado fijo. Los impuestos reales dependen de tu W-4, estado civil y deducciones.' : 'Tax rate is a flat estimate. Actual taxes depend on your W-4, filing status and deductions.',
  };
}

/* ---------- 34. Roth vs Traditional IRA ---------- */
export function rothvstrad(v, lang = 'en') {
  const years = Math.max(0, Math.min(60, (v.retireAge || 65) - (v.age || 30)));
  const contrib = v.contrib || 0, r = (v.rate || 7) / 100;
  const nowRate = (v.nowRate || 22) / 100, retRate = (v.retRate || 22) / 100;
  const f = r === 0 ? years : (Math.pow(1 + r, years) - 1) / r;
  const tradPre = contrib * f;
  const tradTax = tradPre * retRate;
  const tradAfter = tradPre - tradTax;
  const rothAfter = contrib * (1 - nowRate) * f;
  const taxNow = contrib * nowRate * years;
  const winner = rothAfter >= tradAfter ? 'Roth' : 'Traditional';
  const diff = Math.abs(rothAfter - tradAfter);
  const sR = [], sT = [], lab = [];
  for (let y = 1; y <= years; y++) {
    const fy = r === 0 ? y : (Math.pow(1 + r, y) - 1) / r;
    sR.push(round2(contrib * (1 - nowRate) * fy));
    sT.push(round2(contrib * fy * (1 - retRate)));
    lab.push(YR(lang) + y);
  }
  return {
    outputs: [
      { label: L(lang, 'Winner'), value: (lang === 'es' ? 'IRA ' : '') + winner + (lang === 'es' ? '' : ' IRA'), highlight: true },
      { label: L(lang, 'Roth value (after tax)'), value: fmt(rothAfter), highlight: true },
      { label: L(lang, 'Traditional value (after tax)'), value: fmt(tradAfter), highlight: true },
      { label: L(lang, 'Difference'), value: fmt(diff) },
      { label: L(lang, 'Tax paid now (Roth)'), value: fmt(taxNow) },
      { label: L(lang, 'Tax paid at withdrawal (Traditional)'), value: fmt(tradTax) },
      { label: L(lang, 'Total contributions'), value: fmt(contrib * years) },
      { label: L(lang, 'Years invested'), value: String(years) },
    ],
    donut: {
      labels: [L(lang, 'Roth value (after tax)'), L(lang, 'Traditional value (after tax)')],
      values: [Math.max(0, rothAfter), Math.max(0, tradAfter)],
      colors: ['#22c55e', '#1e3a8a'],
    },
    line: null,
    stacked: {
      labels: lab,
      series: [
        { name: 'Roth IRA', values: sR, color: '#22c55e' },
        { name: L(lang, 'Traditional IRA'), values: sT, color: '#1e3a8a' },
      ],
      title: L(lang, 'Balance growth over time'),
    },
    note: lang === 'es'
      ? 'Modelo simplificado: aportes al final de cada año, sin límites del IRS ni RMD. Los impuestos reales dependen de tu situación.'
      : 'Simplified model: year-end contributions, no IRS limits or RMDs. Actual taxes depend on your situation.',
  };
}

/* ---------- 35. Biweekly mortgage payoff ---------- */
export function biweekly(v, lang = 'en') {
  const loan = v.loan || 0, annual = (v.rate || 6.5) / 100, years = v.years || 30;
  const n = years * 12, rm = annual / 12;
  const monthly = pmt(loan, rm, n);
  let b = loan, intStd = 0, mStd = 0;
  while (b > 0.01 && mStd < n + 24) {
    const i = b * rm;
    intStd += Math.min(i, b + i);
    b = b + i - Math.min(monthly, b + i);
    mStd++;
    if (b <= 0.01) { b = 0; break; }
  }
  const rb = annual / 26, bwPay = monthly / 2;
  let bb = loan, intBw = 0, per = 0;
  while (bb > 0.01 && per < 26 * 60) {
    const i = bb * rb;
    intBw += i;
    bb = bb + i - Math.min(bwPay, bb + i);
    per++;
    if (bb <= 0.01) { bb = 0; break; }
  }
  const yrsStd = mStd / 12, yrsBw = per / 26;
  const yrsSaved = Math.max(0, yrsStd - yrsBw);
  const intSaved = Math.max(0, intStd - intBw);
  const balS = [], balB = [], lab = [];
  b = loan; bb = loan;
  const maxY = Math.ceil(Math.max(yrsStd, yrsBw));
  for (let y = 1; y <= maxY; y++) {
    for (let m = 0; m < 12 && b > 0; m++) { const i = b * rm; b = Math.max(0, b + i - monthly); }
    for (let k = (y - 1) * 26; k < y * 26 && bb > 0; k++) { const i = bb * rb; bb = Math.max(0, bb + i - bwPay); }
    balS.push(round2(b));
    balB.push(round2(bb));
    lab.push(YR(lang) + y);
  }
  return {
    outputs: [
      { label: L(lang, 'Payoff time (biweekly)'), value: yrsBw.toFixed(1) + ' ' + L(lang, 'years'), highlight: true },
      { label: L(lang, 'Years saved'), value: yrsSaved.toFixed(1) + ' ' + L(lang, 'years'), highlight: true },
      { label: L(lang, 'Interest saved'), value: fmt(intSaved), highlight: true },
      { label: L(lang, 'Biweekly payment'), value: fmt(bwPay) },
      { label: L(lang, 'Monthly payment'), value: fmt(monthly) },
      { label: L(lang, 'Standard total interest'), value: fmt(intStd) },
      { label: L(lang, 'Biweekly total interest'), value: fmt(intBw) },
      { label: L(lang, 'Payoff time (standard)'), value: yrsStd.toFixed(1) + ' ' + L(lang, 'years') },
    ],
    donut: {
      labels: [L(lang, 'Standard total interest'), L(lang, 'Biweekly total interest')],
      values: [Math.max(0, intStd), Math.max(0, intBw)],
      colors: ['#94a3b8', '#22c55e'],
    },
    line: null,
    stacked: {
      labels: lab,
      series: [
        { name: L(lang, 'Standard schedule'), values: balS, color: '#94a3b8' },
        { name: L(lang, 'Biweekly schedule'), values: balB, color: '#22c55e' },
      ],
      title: L(lang, 'Remaining balance by year'),
    },
    note: lang === 'es'
      ? 'El pago quincenal equivale a 13 pagos mensuales al año. No todos los prestamistas lo aplican automáticamente al capital; confirma con el tuyo.'
      : 'Biweekly payments equal 13 monthly payments per year. Not all lenders auto-apply the extra to principal - confirm with yours.',
  };
}

/* ---------- 2026 federal tax helpers (shared by freelancer-tax tools) ---------- */
function fedBrackets2026(status) {
  if (status === 'mfj')
    return [[24800, 0.1], [100800, 0.12], [211400, 0.22], [403550, 0.24], [512450, 0.32], [768700, 0.35], [Infinity, 0.37]];
  if (status === 'hoh')
    return [[17700, 0.1], [67450, 0.12], [105700, 0.22], [201750, 0.24], [256200, 0.32], [640600, 0.35], [Infinity, 0.37]];
  return [[12400, 0.1], [50400, 0.12], [105700, 0.22], [201775, 0.24], [256225, 0.32], [640600, 0.35], [Infinity, 0.37]];
}

function stdDed2026(status) {
  if (status === 'mfj') return 32200;
  if (status === 'hoh') return 24150;
  return 16100;
}

function fedTax2026(taxable, status) {
  const brackets = fedBrackets2026(status);
  let tax = 0, prev = 0;
  for (const [cap, r] of brackets) {
    const inB = Math.min(taxable, cap) - prev;
    if (inB > 0) tax += inB * r;
    prev = cap;
    if (taxable <= cap) break;
  }
  return tax;
}

/* Self-employment tax on net SE earnings (Schedule C profit), 2026 law. */
function seTax2026(netSE, status) {
  const base = Math.max(0, netSE) * 0.9235;
  const ssPart = Math.min(base, 184500) * 0.124;
  const medPart = base * 0.029;
  const addlThreshold = status === 'mfj' ? 250000 : 200000;
  const addl = Math.max(0, base - addlThreshold) * 0.009;
  return { base, ssPart, medPart, addl, total: ssPart + medPart + addl };
}

/* ---------- 39. 1099 vs W-2 take-home pay (2026 figures) ---------- */
export function se1099vsw2(v, lang = 'en') {
  const gross = Math.max(0, v.gross || 0);
  const status = v.filingStatus || 'single';
  const stateRate = (v.stateRate || 0) / 100;
  const stdDed = stdDed2026(status);
  const addlThreshold = status === 'mfj' ? 250000 : 200000;

  /* W-2 employee side: employer pays half of FICA behind the scenes. */
  const w2Taxable = Math.max(0, gross - stdDed);
  const w2Fed = fedTax2026(w2Taxable, status);
  const w2SS = Math.min(gross, 184500) * 0.062;
  const w2Med = gross * 0.0145;
  const w2Addl = Math.max(0, gross - addlThreshold) * 0.009;
  const w2Fica = w2SS + w2Med + w2Addl;
  const w2State = gross * stateRate;
  const w2TakeHome = gross - w2Fed - w2Fica - w2State;

  /* 1099 contractor side: pays both halves via SE tax, deducts half. */
  function c1099(g) {
    const se = seTax2026(g, status);
    const halfSE = se.total / 2;
    const agi = Math.max(0, g - halfSE);
    const taxable = Math.max(0, agi - stdDed);
    const fed = fedTax2026(taxable, status);
    const state = g * stateRate;
    return { takeHome: g - se.total - fed - state, seTax: se.total, fed, state };
  }
  const c = c1099(gross);

  /* Break-even: 1099 gross needed to match the W-2 take-home (bisection). */
  let breakEven = gross, multiplier = 1;
  if (gross > 0 && c.takeHome < w2TakeHome) {
    let lo = gross, hi = gross * 2 + 5000, guard = 0;
    while (c1099(hi).takeHome < w2TakeHome && guard < 20) { hi *= 1.5; guard++; }
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      if (c1099(mid).takeHome < w2TakeHome) lo = mid; else hi = mid;
    }
    breakEven = (lo + hi) / 2;
    multiplier = breakEven / gross;
  }

  const gap = w2TakeHome - c.takeHome;
  return {
    outputs: [
      { label: 'W-2 take-home pay', value: fmt(w2TakeHome), highlight: true },
      { label: '1099 take-home pay (same gross)', value: fmt(c.takeHome), highlight: true },
      { label: '1099 break-even gross', value: fmt(breakEven), highlight: true },
      { label: 'Contractor rate multiplier', value: multiplier.toFixed(2) + 'x  (charge ' + (Math.round((multiplier - 1) * 1000) / 10) + '% more than the W-2 salary)' },
      { label: 'W-2 federal income tax', value: fmt(w2Fed) },
      { label: 'W-2 FICA (employee half)', value: fmt(w2Fica) },
      { label: '1099 self-employment tax', value: fmt(c.seTax) },
      { label: '1099 federal income tax', value: fmt(c.fed) },
      { label: 'State tax, flat estimate (both)', value: fmt(gross * stateRate) },
      { label: 'Take-home gap at equal gross', value: fmt(Math.max(0, gap)) },
    ],
    donut: null,
    line: null,
    stacked: {
      labels: ['W-2 employee', '1099 contractor'],
      series: [
        { name: 'Take-home pay', values: [round2(Math.max(0, w2TakeHome)), round2(Math.max(0, c.takeHome))], color: '#22c55e' },
        { name: 'All taxes', values: [round2(Math.max(0, gross - w2TakeHome)), round2(Math.max(0, gross - c.takeHome))], color: '#ef4444' },
      ],
      title: 'Take-home comparison at the same gross pay',
    },
    note: 'Planning estimate using 2026 federal brackets, standard deduction, and SE tax law (SS wage base $184,500). Assumes the 1099 gross equals net self-employment earnings (no business expenses deducted) and a flat state rate. Real results vary with deductions, W-4 withholding, and your state\'s actual tax code.',
  };
}

/* ---------- 40. Self-employment tax (2026) ---------- */
export function selfemptax(v, lang = 'en') {
  const income = Math.max(0, v.netIncome || 0);
  const status = v.filingStatus || 'single';
  const stdDed = stdDed2026(status);
  const se = seTax2026(income, status);
  const halfSE = se.total / 2;
  const agi = Math.max(0, income - halfSE);
  const taxable = Math.max(0, agi - stdDed);
  const fedTax = fedTax2026(taxable, status);
  const totalTax = se.total + fedTax;
  const effective = income > 0 ? (totalTax / income) * 100 : 0;
  return {
    outputs: [
      { label: 'Self-employment tax', value: fmt(se.total), highlight: true },
      { label: 'Social Security part (12.4% to $184,500)', value: fmt(se.ssPart) },
      { label: 'Medicare part (2.9%, no cap)', value: fmt(se.medPart) },
      { label: 'Additional Medicare (0.9%)', value: fmt(se.addl) },
      { label: 'Deductible half (lowers income tax)', value: fmt(halfSE) },
      { label: 'Estimated federal income tax', value: fmt(fedTax) },
      { label: 'Combined tax bill', value: fmt(totalTax), highlight: true },
      { label: 'Effective tax rate', value: effective.toFixed(1) + '%' },
      { label: 'You keep', value: fmt(Math.max(0, income - totalTax)) },
    ],
    donut: {
      labels: ['You keep', 'SE tax', 'Income tax'],
      values: [round2(Math.max(0, income - totalTax)), round2(se.total), round2(fedTax)],
      colors: ['#22c55e', '#1e3a8a', '#38bdf8'],
    },
    line: null,
    stacked: null,
    note: 'Estimate using 2026 law: SE tax is 15.3% on 92.35% of net earnings (12.4% Social Security to the $184,500 wage base + 2.9% Medicare), plus 0.9% additional Medicare above $200k single / $250k joint. Half of SE tax is deductible for income tax. Income tax uses the 2026 standard deduction; setting aside 25-30% of profit is a common rule of thumb.',
  };
}

/* ---------- 41. Quarterly estimated tax (2026) ---------- */
export function quarterlytax(v, lang = 'en') {
  const seIncome = Math.max(0, v.seIncome || 0);
  const w2Wages = Math.max(0, v.w2Wages || 0);
  const w2Withholding = Math.max(0, v.w2Withholding || 0);
  const priorTax = Math.max(0, v.priorYearTax || 0);
  const priorHighAGI = !!v.priorHighAGI;
  const status = v.filingStatus || 'single';
  const stdDed = stdDed2026(status);

  const se = seTax2026(seIncome, status);
  const halfSE = se.total / 2;
  const agi = Math.max(0, seIncome - halfSE + w2Wages);
  const taxable = Math.max(0, agi - stdDed);
  const fedTax = fedTax2026(taxable, status);
  const totalLiability = se.total + fedTax;

  /* Safe harbor: pay the smaller of 90% of current-year tax or 100%/110% of prior-year tax. */
  const safeHarbor = priorTax * (priorHighAGI ? 1.1 : 1.0);
  const targetAnnual = Math.min(totalLiability * 0.9, safeHarbor);
  const requiredAnnual = Math.max(0, targetAnnual - w2Withholding);
  const quarterly = requiredAnnual / 4;
  const cum = [1, 2, 3, 4].map((q) => round2(quarterly * q));

  return {
    outputs: [
      { label: 'Pay each quarter', value: fmt(quarterly), highlight: true },
      { label: 'Total 2026 tax liability (est.)', value: fmt(totalLiability), highlight: true },
      { label: 'Safe-harbor target (' + (priorHighAGI ? '110' : '100') + '% of prior-year tax)', value: fmt(safeHarbor) },
      { label: 'Annual estimated needed (after W-2 withholding)', value: fmt(requiredAnnual) },
      { label: 'Self-employment tax portion', value: fmt(se.total) },
      { label: 'Federal income tax portion', value: fmt(fedTax) },
      { label: 'Q1 due Apr 15, 2026', value: fmt(quarterly) },
      { label: 'Q2 due Jun 15, 2026', value: fmt(quarterly) },
      { label: 'Q3 due Sep 15, 2026', value: fmt(quarterly) },
      { label: 'Q4 due Jan 15, 2027', value: fmt(quarterly) },
    ],
    donut: {
      labels: ['SE tax', 'Income tax'],
      values: [round2(se.total), round2(fedTax)],
      colors: ['#1e3a8a', '#38bdf8'],
    },
    line: {
      labels: ['Q1 (Apr 15)', 'Q2 (Jun 15)', 'Q3 (Sep 15)', 'Q4 (Jan 15)'],
      values: cum,
      title: 'Cumulative estimated payments through 2026',
    },
    stacked: null,
    note: 'Pay the smaller of 90% of this year\'s tax or 100% of last year\'s tax (110% if prior-year AGI exceeded $150k) to avoid an underpayment penalty - W-2 withholding counts toward it. Due dates: April 15, June 15, September 15, 2026 and January 15, 2027. State estimated taxes are separate. This is a planning estimate, not tax advice.',
  };
}

/* ---------- 42. Roth vs Traditional 401(k) with employer match (2026) ---------- */
/* Equal-take-home normalization: $1 pre-tax to Traditional costs (1-nowRate) of
   take-home, so the Roth contribution with the identical paycheck impact is
   contrib*(1-nowRate). Employer match always lands pre-tax (taxed at withdrawal). */
export function roth401k(v, lang = 'en') {
  const age = Math.max(0, v.age || 0);
  const retireAge = Math.max(0, v.retireAge || 0);
  const years = Math.max(0, Math.min(60, retireAge - age));
  const nowRate = Math.max(0, Math.min(0.9, (v.nowRate || 0) / 100));
  const retRate = Math.max(0, Math.min(0.9, (v.retRate || 0) / 100));
  const contrib = Math.max(0, v.contrib || 0);
  const salary = Math.max(0, v.salary || 0);
  const matchPct = Math.max(0, (v.matchPct || 0) / 100);
  const matchCap = Math.max(0, (v.matchCap || 0) / 100);
  const r = Math.max(0, (v.rate || 0) / 100);

  const f = r === 0 ? years : (Math.pow(1 + r, years) - 1) / r;
  const matchAnnual = Math.min(contrib, salary * matchCap) * matchPct;

  /* Traditional path: full pre-tax contribution + match, all taxed at withdrawal. */
  const tradBalance = (contrib + matchAnnual) * f;
  const tradAfter = tradBalance * (1 - retRate);
  const tradTaxPaid = tradBalance * retRate;

  /* Roth path (same take-home cost): smaller after-tax contribution, tax-free
     growth; the employer match still rides pre-tax and is taxed at withdrawal. */
  const takeHomeCost = contrib * (1 - nowRate);
  const rothOwnBalance = takeHomeCost * f;
  const matchBalance = matchAnnual * f;
  const matchAfter = matchBalance * (1 - retRate);
  const rothAfter = rothOwnBalance + matchAfter;
  const rothTaxPaid = (contrib - takeHomeCost) * years + matchBalance * retRate;

  const winner = rothAfter >= tradAfter ? 'Roth 401(k)' : 'Traditional 401(k)';
  const diff = Math.abs(rothAfter - tradAfter);

  const sR = [], sT = [], lab = [];
  for (let y = 1; y <= years; y++) {
    const fy = r === 0 ? y : (Math.pow(1 + r, y) - 1) / r;
    sR.push(round2(takeHomeCost * fy + matchAnnual * fy * (1 - retRate)));
    sT.push(round2((contrib + matchAnnual) * fy * (1 - retRate)));
    lab.push('Yr ' + y);
  }

  return {
    outputs: [
      { label: 'Winner (after tax)', value: winner, highlight: true },
      { label: 'Roth 401(k) value at retirement', value: fmt(rothAfter), highlight: true },
      { label: 'Traditional 401(k) value at retirement', value: fmt(tradAfter), highlight: true },
      { label: 'Difference', value: fmt(diff) },
      { label: 'Annual take-home cost (identical both ways)', value: fmt(takeHomeCost) },
      { label: 'Roth annual contribution (same paycheck hit)', value: fmt(takeHomeCost) },
      { label: 'Employer match per year', value: fmt(matchAnnual) },
      { label: 'Match value at retirement (after tax)', value: fmt(matchAfter) },
      { label: 'Lifetime tax paid - Roth path', value: fmt(rothTaxPaid) },
      { label: 'Lifetime tax paid - Traditional path', value: fmt(tradTaxPaid) },
      { label: 'Years invested', value: String(years) },
    ],
    donut: {
      labels: ['Roth 401(k) after tax', 'Traditional 401(k) after tax'],
      values: [round2(Math.max(0, rothAfter)), round2(Math.max(0, tradAfter))],
      colors: ['#22c55e', '#1e3a8a'],
    },
    line: null,
    stacked: {
      labels: lab,
      series: [
        { name: 'Roth 401(k)', values: sR, color: '#22c55e' },
        { name: 'Traditional 401(k)', values: sT, color: '#1e3a8a' },
      ],
      title: 'After-tax balance growth over time',
    },
    note: 'Equal-take-home comparison: the Roth contribution is sized so both choices reduce your paycheck by the same amount - the only fair way to compare. Employer match is always pre-tax and taxed at withdrawal in both paths. Simplified model: year-end contributions, constant tax rates and returns, no IRS contribution limits, RMDs, or early-withdrawal penalties. Actual results depend on your tax situation.',
  };
}

/* ---------- 43. Side-hustle / gig-worker tax (2026) ---------- */
export function sidehustle(v, lang = 'en') {
  const w2 = Math.max(0, v.w2Salary || 0);
  const gross = Math.max(0, v.hustleIncome || 0);
  const expenses = Math.max(0, Math.min(gross, v.hustleExpenses || 0));
  const status = v.filingStatus || 'single';
  const stdDed = stdDed2026(status);

  const netHustle = gross - expenses;
  const se = seTax2026(netHustle, status);
  const halfSE = se.total / 2;

  /* Marginal income tax caused by the hustle: total tax with vs without it. */
  const agiWith = Math.max(0, w2 + netHustle - halfSE);
  const agiWithout = Math.max(0, w2);
  const taxWith = fedTax2026(Math.max(0, agiWith - stdDed), status);
  const taxWithout = fedTax2026(Math.max(0, agiWithout - stdDed), status);
  const marginalIncomeTax = Math.max(0, taxWith - taxWithout);

  const hustleTax = se.total + marginalIncomeTax;
  const takeHome = Math.max(0, netHustle - hustleTax);
  const quarterly = hustleTax / 4;
  const setAside = gross > 0 ? (hustleTax / gross) * 100 : 0;
  const effRate = netHustle > 0 ? (hustleTax / netHustle) * 100 : 0;

  return {
    outputs: [
      { label: 'Side-hustle take-home pay', value: fmt(takeHome), highlight: true },
      { label: 'Total hustle tax bill', value: fmt(hustleTax), highlight: true },
      { label: 'Set aside per hustle dollar', value: (Math.round(setAside * 10) / 10) + '%', highlight: true },
      { label: 'Self-employment tax on hustle', value: fmt(se.total) },
      { label: 'Extra income tax from hustle', value: fmt(marginalIncomeTax) },
      { label: 'Net hustle profit (after expenses)', value: fmt(netHustle) },
      { label: 'Quarterly estimated payment (hustle portion)', value: fmt(quarterly) },
      { label: 'Effective tax rate on hustle profit', value: effRate.toFixed(1) + '%' },
      { label: 'Deductible half of SE tax', value: fmt(halfSE) },
    ],
    donut: {
      labels: ['You keep', 'SE tax', 'Income tax'],
      values: [round2(takeHome), round2(se.total), round2(marginalIncomeTax)],
      colors: ['#22c55e', '#1e3a8a', '#38bdf8'],
    },
    line: null,
    stacked: null,
    note: 'Planning estimate using 2026 federal law (SE tax 15.3% on 92.35% of net profit, SS wage base $184,500; standard deduction ' + fmt(stdDed) + ' single). Assumes W-2 withholding already covers the salary portion. Set aside the "per hustle dollar" percentage from every payout - gig platforms withhold nothing. State tax and the 0.9% additional Medicare above $200k single / $250k joint are not included. Not tax advice.',
  };
}

/* ---------- 44. Calculadora de pago mínimo de tarjeta (ES, Banxico) ---------- */
/* Simula pagar solo el mínimo (regla Banxico: % del saldo o piso fijo) vs un
   pago fijo mayor. El CAT se usa como tasa anual de la simulación. */
export function pagominimo(v, lang = 'en') {
  const saldo = Math.max(0, v.saldo || 0);
  const cat = Math.max(0, v.cat || 0) / 100;
  const pctMin = Math.max(0.1, v.pctMin || 1.5) / 100;
  const piso = Math.max(0, v.piso || 0);
  const pagoFijo = Math.max(0, v.pagoFijo || 0);
  const rm = cat / 12;

  function anosMeses(m) {
    const a = Math.floor(m / 12), r = m % 12;
    return a > 0 ? a + ' años' + (r > 0 ? ', ' + r + ' meses' : '') : m + ' meses';
  }

  function simular(pagoFn) {
    let b = saldo, meses = 0, totInt = 0;
    const pts = [], lab = [];
    if (saldo <= 0.01) return { meses: 0, totInt: 0, total: 0, nunca: false, pts, lab };
    if (pagoFn(saldo) <= saldo * rm + 0.001) return { meses: 0, totInt: 0, total: 0, nunca: true, pts, lab };
    while (b > 0.01 && meses < 1200) {
      const interes = b * rm;
      let pago = Math.min(pagoFn(b), b + interes);
      if (pago <= interes) return { meses, totInt, total: totInt + (saldo - b), nunca: true, pts, lab };
      totInt += interes;
      b = b + interes - pago;
      meses++;
      if (meses % 12 === 0) { pts.push(round2(Math.max(0, b))); lab.push('Año ' + meses / 12); }
    }
    pts.push(0); lab.push('Listo');
    return { meses, totInt, total: saldo + totInt, nunca: false, pts, lab };
  }

  const minFn = (b) => Math.max(b * pctMin, piso);
  const rMin = simular(minFn);
  const rFijo = pagoFijo > 0 ? simular(() => pagoFijo) : null;

  const ahorroInt = rFijo && !rFijo.nunca && !rMin.nunca ? Math.max(0, rMin.totInt - rFijo.totInt) : 0;
  const ahorroMeses = rFijo && !rFijo.nunca && !rMin.nunca ? Math.max(0, rMin.meses - rFijo.meses) : 0;

  const outputs = [];
  if (rMin.nunca) {
    outputs.push({ label: 'Pagando solo el mínimo', value: 'Nunca terminas: el pago no cubre el interés mensual', highlight: true });
  } else {
    outputs.push({ label: 'Tiempo pagando solo el mínimo', value: anosMeses(rMin.meses), highlight: true });
    outputs.push({ label: 'Intereses totales (solo mínimo)', value: fmt(rMin.totInt), highlight: true });
    outputs.push({ label: 'Total pagado (solo mínimo)', value: fmt(rMin.total) });
  }
  if (rFijo) {
    if (rFijo.nunca) {
      outputs.push({ label: 'Con pago fijo de ' + fmt(pagoFijo) + '/mes', value: 'Tampoco alcanza: debe superar el interés mensual' });
    } else {
      outputs.push({ label: 'Tiempo con pago fijo de ' + fmt(pagoFijo) + '/mes', value: anosMeses(rFijo.meses), highlight: true });
      outputs.push({ label: 'Intereses con pago fijo', value: fmt(rFijo.totInt) });
      if (!rMin.nunca) {
        outputs.push({ label: 'Ahorro en intereses', value: fmt(ahorroInt), highlight: true });
        outputs.push({ label: 'Tiempo ahorrado', value: anosMeses(ahorroMeses) });
      } else {
        outputs.push({ label: 'Ventaja del pago fijo', value: 'Sales de una deuda que con el mínimo nunca terminaría', highlight: true });
      }
    }
  }
  outputs.push({ label: 'Pago mínimo este mes', value: fmt(Math.min(minFn(saldo), saldo * (1 + rm))) });

  return {
    outputs,
    donut: rMin.nunca ? null : {
      labels: ['Capital', 'Intereses (solo mínimo)'],
      values: [round2(saldo), round2(rMin.totInt)],
      colors: ['#1e3a8a', '#ef4444'],
    },
    line: (!rMin.nunca && rFijo && !rFijo.nunca) ? {
      labels: rMin.lab.filter((_, i) => i < rFijo.lab.length || true).slice(0, Math.max(rMin.lab.length, rFijo.lab.length)),
      values: rMin.pts,
      title: 'Saldo con pago mínimo año por año',
    } : null,
    stacked: null,
    note: 'Simulación con la regla habitual de pago mínimo en México (el mayor entre el % del saldo y el piso fijo; Banxico/CONDUSEF suelen usar 1.5% como referencia, cada banco define el suyo). El CAT se usa como tasa anual e incluye comisiones por definición, por lo que el costo real puede variar. No se agregan compras nuevas ni anualidades. Es un estimado educativo, no asesoría financiera.',
  };
}

/* ---- Text tools (pure string stats; UI lives in components/text-tools) ---- */

const TEXT_LABELS = {
  en: {
    chars: 'Characters (with spaces)',
    charsNoSpaces: 'Characters (no spaces)',
    words: 'Words',
    lines: 'Lines',
    sentences: 'Sentences',
    reading: 'Reading time (~200 wpm)',
    speaking: 'Speaking time (~150 wpm)',
    converted: 'Converted text',
    previewNote: 'Live preview above - use the full tool for copy & platform meters.',
  },
  es: {
    chars: 'Caracteres (con espacios)',
    charsNoSpaces: 'Caracteres (sin espacios)',
    words: 'Palabras',
    lines: 'Líneas',
    sentences: 'Oraciones',
    reading: 'Tiempo de lectura (~200 ppm)',
    speaking: 'Tiempo de narración (~150 ppm)',
    converted: 'Texto convertido',
    previewNote: 'Vista previa en vivo arriba - usa la herramienta completa para copiar y ver los medidores.',
  },
};

export function textCharStats(v, lang = 'en') {
  const L = TEXT_LABELS[lang] || TEXT_LABELS.en;
  const s = textStats(v && v.text);
  return {
    outputs: [
      { label: L.chars, value: String(s.chars), highlight: true },
      { label: L.charsNoSpaces, value: String(s.charsNoSpaces) },
      { label: L.words, value: String(s.words) },
      { label: L.lines, value: String(s.lines) },
      { label: L.reading, value: formatDuration(readingSeconds(s.words), lang) },
    ],
    note: L.previewNote,
  };
}

export function textWordStats(v, lang = 'en') {
  const L = TEXT_LABELS[lang] || TEXT_LABELS.en;
  const s = textStats(v && v.text);
  return {
    outputs: [
      { label: L.words, value: String(s.words), highlight: true },
      { label: L.chars, value: String(s.chars) },
      { label: L.sentences, value: String(s.sentences) },
      { label: L.reading, value: formatDuration(readingSeconds(s.words, 200), lang) },
      { label: L.speaking, value: formatDuration(readingSeconds(s.words, 150), lang) },
    ],
    note: L.previewNote,
  };
}

export function textCaseStats(v, lang = 'en') {
  const L = TEXT_LABELS[lang] || TEXT_LABELS.en;
  const text = (v && v.text) || '';
  const mode = (v && v.mode) || 'upper';
  const out = convertCase(text, mode);
  const s = textStats(out);
  const shown = out.length > 220 ? out.slice(0, 220) + '…' : out;
  return {
    outputs: [
      { label: L.converted, value: shown || '-', highlight: true },
      { label: L.words, value: String(s.words) },
      { label: L.chars, value: String(s.chars) },
    ],
    note: L.previewNote,
  };
}

/* ---- QR tools (payload summaries; full rendering lives in components/qr-tools) ---- */
import { buildWifiPayload, qrFits } from './qr-tools.js';

const QR_LABELS = {
  en: {
    payload: 'Encoded payload',
    chars: 'Payload size (bytes)',
    ecc: 'Error correction',
    fits: 'Fits in a QR code',
    yes: 'Yes',
    no: 'Too long - shorten it',
    size: 'Download size',
    previewNote: 'Live preview above - use the full tool for the QR image and downloads.',
  },
  es: {
    payload: 'Contenido codificado',
    chars: 'Tamaño (bytes)',
    ecc: 'Corrección de errores',
    fits: 'Cabe en un QR',
    yes: 'Sí',
    no: 'Demasiado largo - acórtalo',
    size: 'Tamaño de descarga',
    previewNote: 'Vista previa en vivo arriba - usa la herramienta completa para la imagen QR y las descargas.',
  },
};

export function qrCodeStats(v, lang = 'en') {
  const L = QR_LABELS[lang] || QR_LABELS.en;
  const text = (v && (v.text || v.content)) || '';
  const ecc = (v && v.ecc) || 'M';
  const size = (v && v.size) || 512;
  const bytes = Buffer.byteLength(String(text), 'utf8');
  const shown = text.length > 120 ? text.slice(0, 120) + '...' : text;
  return {
    outputs: [
      { label: L.payload, value: shown || '-', highlight: true },
      { label: L.chars, value: String(bytes) },
      { label: L.ecc, value: ecc },
      { label: L.fits, value: qrFits(text, ecc) ? L.yes : L.no },
      { label: L.size, value: size + ' x ' + size + ' px' },
    ],
    note: L.previewNote,
  };
}

export function wifiQrStats(v, lang = 'en') {
  const L = QR_LABELS[lang] || QR_LABELS.en;
  const payload = buildWifiPayload({
    ssid: (v && v.ssid) || '',
    password: (v && v.password) || '',
    encryption: (v && v.encryption) || 'WPA',
    hidden: !!(v && v.hidden),
  });
  const bytes = Buffer.byteLength(payload, 'utf8');
  return {
    outputs: [
      { label: L.payload, value: payload, highlight: true },
      { label: L.chars, value: String(bytes) },
      { label: L.fits, value: qrFits(payload, 'M') ? L.yes : L.no },
    ],
    note: L.previewNote,
  };
}

/* ---- Pay Stub Generator stats (gross / deductions / net from stub inputs) ---- */
const PAYSTUB_LABELS = {
  en: {
    gross: 'Gross pay', ded: 'Total deductions', net: 'Net pay', rate: 'Effective deduction rate',
    note: 'Estimate only - your employer payroll applies the exact tax tables.',
  },
  es: {
    gross: 'Pago bruto', ded: 'Deducciones totales', net: 'Pago neto', rate: 'Tasa efectiva de deducción',
    note: 'Solo una estimación - tu empleador aplica las tablas fiscales exactas.',
  },
};

export function payStubStats(v, lang = 'en') {
  const L = PAYSTUB_LABELS[lang] || PAYSTUB_LABELS.en;
  const n = (x) => {
    const f = parseFloat(x);
    return Number.isFinite(f) && f > 0 ? f : 0;
  };
  const hourly = !v || v.payType !== 'salary';
  const rate = n(v && v.rate);
  const regularPay = hourly ? rate * n(v && v.hours) : n(v && v.salary);
  const overtimePay = hourly ? rate * n(v && v.otHours) * (n(v && v.otMult) || 1.5) : 0;
  const gross = regularPay + overtimePay + n(v && v.bonus) + n(v && v.commission) + n(v && v.otherEarn);
  const ss = v && v.ssAuto === false ? n(v.ss) : gross * 0.062;
  const med = v && v.medAuto === false ? n(v.med) : gross * 0.0145;
  const ded = n(v && v.fed) + n(v && v.state) + ss + med + n(v && v.retirement) + n(v && v.health) + n(v && v.otherDed);
  const net = gross - ded;
  const money = (x) =>
    new Intl.NumberFormat(lang === 'es' ? 'es-MX' : 'en-US', {
      style: 'currency', currency: 'USD', minimumFractionDigits: 2,
    }).format(x);
  return {
    outputs: [
      { label: L.gross, value: money(gross), highlight: true },
      { label: L.ded, value: money(ded) },
      { label: L.net, value: money(net), highlight: true },
      { label: L.rate, value: gross > 0 ? ((ded / gross) * 100).toFixed(1) + '%' : '-' },
    ],
    note: L.note,
  };
}

/* Password Generator: static SEO preview (the interactive tool is client-side). */
const PASSWORD_LABELS = {
  en: {
    length: 'Password length',
    charset: 'Character pool',
    entropy: 'Entropy (20 chars, all sets)',
    note: 'Preview only - use the interactive tool above to generate and copy.',
  },
  es: {
    length: 'Longitud',
    charset: 'Caracteres posibles',
    entropy: 'Entropía (20 caracteres, todo)',
    note: 'Solo vista previa - usa la herramienta interactiva para generar y copiar.',
  },
};

export function passwordStats(v, lang = 'en') {
  const L = PASSWORD_LABELS[lang] || PASSWORD_LABELS.en;
  const bits = 20 * Math.log2(88);
  return {
    outputs: [
      { label: L.length, value: '20', highlight: true },
      { label: L.charset, value: '88' },
      { label: L.entropy, value: '~' + bits.toFixed(0) + ' bits' },
    ],
    note: L.note,
  };
}

const JSON_LABELS = {
  en: {
    modes: 'Modes',
    valid: 'Valid JSON',
    keys: 'Top-level keys',
    note: 'Preview only - paste your JSON above and format it interactively.',
  },
  es: {
    modes: 'Modos',
    valid: 'JSON válido',
    keys: 'Claves de nivel superior',
    note: 'Solo vista previa - pega tu JSON arriba y dale formato de forma interactiva.',
  },
};

export function jsonStats(v, lang = 'en') {
  const L = JSON_LABELS[lang] || JSON_LABELS.en;
  return {
    outputs: [
      { label: L.valid, value: '100%', highlight: true },
      { label: L.modes, value: '4' },
      { label: L.keys, value: 'CSV' },
    ],
    note: L.note,
  };
}

const UUID_LABELS = {
  en: {
    version: 'Version',
    batch: 'Bulk mode',
    rfccited: 'RFC 4122',
    note: 'Preview only - use the interactive tool to generate and copy UUIDs.',
  },
  es: {
    version: 'Versión',
    batch: 'Modo masivo',
    rfccited: 'RFC 4122',
    note: 'Solo vista previa - usa la herramienta interactiva para generar y copiar UUIDs.',
  },
};

export function uuidStats(v, lang = 'en') {
  const L = UUID_LABELS[lang] || UUID_LABELS.en;
  return {
    outputs: [
      { label: L.version, value: 'v4', highlight: true },
      { label: L.batch, value: '1-500' },
      { label: L.rfccited, value: 'crypto' },
    ],
    note: L.note,
  };
}

const LOREM_LABELS = {
  en: {
    themes: 'Text themes',
    paragraphs: 'Paragraphs per run',
    words: 'Words per paragraph',
    note: 'Preview only - use the interactive tool above to generate themed placeholder text.',
  },
  es: {
    themes: 'Temas de texto',
    paragraphs: 'Párrafos por generación',
    words: 'Palabras por párrafo',
    note: 'Solo vista previa - usa la herramienta interactiva para generar texto de relleno temático.',
  },
};

export function loremStats(v, lang = 'en') {
  const L = LOREM_LABELS[lang] || LOREM_LABELS.en;
  return {
    outputs: [
      { label: L.themes, value: '4', highlight: true },
      { label: L.paragraphs, value: '1-10' },
      { label: L.words, value: '~30-85' },
    ],
    note: L.note,
  };
}

const TIMER_LABELS = {
  en: {
    modes: 'Modes',
    presets: 'Timer presets',
    laps: 'Lap times',
    note: 'Preview only - use the interactive tool above: stopwatch with laps, countdown timer and Pomodoro focus sessions.',
  },
  es: {
    modes: 'Modos',
    presets: 'Ajustes rápidos',
    laps: 'Vueltas',
    note: 'Solo vista previa - usa la herramienta interactiva: cronómetro con vueltas, temporizador y sesiones Pomodoro.',
  },
};

export function stopwatchStats(v, lang = 'en') {
  const L = TIMER_LABELS[lang] || TIMER_LABELS.en;
  return {
    outputs: [
      { label: L.modes, value: '3', highlight: true },
      { label: L.presets, value: '8' },
      { label: L.laps, value: lang === 'es' ? 'Sí' : 'Yes' },
    ],
    note: L.note,
  };
}

const HEX_LABELS = {
  en: {
    formats: 'Output formats',
    palette: 'Palette steps',
    reverse: 'RGB to HEX',
    note: 'Preview only - use the interactive converter above: HEX to RGB, RGBA and HSL, reverse RGB to HEX, plus a 9-step brand palette.',
  },
  es: {
    formats: 'Formatos de salida',
    palette: 'Pasos de paleta',
    reverse: 'RGB a HEX',
    note: 'Solo vista previa - usa el conversor interactivo: HEX a RGB, RGBA y HSL, RGB a HEX inverso y una paleta de marca de 9 pasos.',
  },
};

export function hexStats(v, lang = 'en') {
  const L = HEX_LABELS[lang] || HEX_LABELS.en;
  return {
    outputs: [
      { label: L.formats, value: '4', highlight: true },
      { label: L.palette, value: '9' },
      { label: L.reverse, value: lang === 'es' ? 'Sí' : 'Yes' },
    ],
    note: L.note,
  };
}

const BARCODE_LABELS = {
  en: {
    formats: 'Barcode formats',
    downloads: 'Download formats',
    sheet: 'Label sheet',
    note: 'Live preview - use the interactive generator: Code 128, EAN-13, UPC-A, Code 39, ITF-14 and Codabar with automatic check digits, SVG/PNG download and a printable label sheet.',
  },
  es: {
    formats: 'Formatos de código',
    downloads: 'Formatos de descarga',
    sheet: 'Hoja de etiquetas',
    note: 'Vista previa en vivo - usa el generador interactivo: Code 128, EAN-13, UPC-A, Code 39, ITF-14 y Codabar con dígitos de control automáticos, descarga SVG/PNG y hoja de etiquetas imprimible.',
  },
};

const IMAGE_LABELS = {
  en: {
    formats: 'Image formats',
    batch: 'Batch upload',
    target: 'Target size mode',
    note: 'Live preview - use the interactive compressor: JPG, PNG and WebP batch compression, quality and resize controls, and a target file size mode for portal limits, all in your browser with no upload.',
  },
  es: {
    formats: 'Formatos de imagen',
    batch: 'Carga por lotes',
    target: 'Modo de tamaño objetivo',
    note: 'Vista previa en vivo - usa el compresor interactivo: compresión por lotes de JPG, PNG y WebP, controles de calidad y tamaño, y modo de tamaño objetivo para límites de portales, todo en tu navegador sin subir nada.',
  },
};

export function imageStats(v, lang = 'en') {
  const L = IMAGE_LABELS[lang] || IMAGE_LABELS.en;
  return {
    outputs: [
      { label: L.formats, value: '3', highlight: true },
      { label: L.batch, value: lang === 'es' ? 'Sí' : 'Yes' },
      { label: L.target, value: lang === 'es' ? 'Sí' : 'Yes' },
    ],
    note: L.note,
  };
}

const RESIZE_LABELS = {
  en: {
    modes: 'Resize modes',
    presets: 'Social presets',
    batch: 'Batch resize',
    note: 'Preview only - use the interactive resizer above: exact size, width, height or percentage scaling, 8 social-media presets, fit, fill and stretch modes, batch processing, all in your browser with no upload.',
  },
  es: {
    modes: 'Modos de cambio de tamaño',
    presets: 'Plantillas sociales',
    batch: 'Cambio por lotes',
    note: 'Solo vista previa - usa el redimensionador interactivo arriba: tamaño exacto, ancho, alto o porcentaje, 8 plantillas de redes sociales, modos de ajuste, relleno y estiramiento, procesamiento por lotes, todo en tu navegador sin subir nada.',
  },
};

export function resizeStats(v, lang = 'en') {
  const L = RESIZE_LABELS[lang] || RESIZE_LABELS.en;
  return {
    outputs: [
      { label: L.modes, value: '5', highlight: true },
      { label: L.presets, value: '8' },
      { label: L.batch, value: lang === 'es' ? 'Sí' : 'Yes' },
    ],
    note: L.note,
  };
}

const GRADIENT_LABELS = {
  en: {
    types: 'Gradient types',
    presets: 'Curated presets',
    exports: 'Export formats',
    note: 'Preview only - use the interactive generator above: linear, radial and conic gradients, 2 to 5 color stops, 8 presets, live preview, copyable CSS and Tailwind classes, PNG and SVG downloads and share links, all in your browser.',
  },
  es: {
    types: 'Tipos de degradado',
    presets: 'Plantillas incluidas',
    exports: 'Formatos de exportación',
    note: 'Solo vista previa - usa el generador interactivo arriba: degradados lineales, radiales y cónicos, 2 a 5 colores, 8 plantillas, vista previa en vivo, CSS y clases Tailwind para copiar, descargas PNG y SVG y enlaces para compartir, todo en tu navegador.',
  },
};

export function gradientStats(v, lang = 'en') {
  const L = GRADIENT_LABELS[lang] || GRADIENT_LABELS.en;
  return {
    outputs: [
      { label: L.types, value: '3', highlight: true },
      { label: L.presets, value: '8' },
      { label: L.exports, value: 'PNG + SVG' },
    ],
    note: L.note,
  };
}

const PALETTE_LABELS = {
  en: {
    harmonies: 'Harmony rules',
    colors: 'Colors per palette',
    exports: 'Export formats',
    note: 'Preview only - use the interactive generator above: pick a base color, choose one of 6 harmony rules, lock swatches and regenerate the rest, check WCAG contrast, and export CSS variables, a Tailwind config or JSON, all in your browser.',
  },
  es: {
    harmonies: 'Reglas de armonía',
    colors: 'Colores por paleta',
    exports: 'Formatos de exportación',
    note: 'Solo vista previa - usa el generador interactivo arriba: elige un color base, una de 6 reglas de armonía, bloquea colores y regenera el resto, revisa el contraste WCAG y exporta variables CSS, una configuración de Tailwind o JSON, todo en tu navegador.',
  },
};

export function paletteStats(v, lang = 'en') {
  const L = PALETTE_LABELS[lang] || PALETTE_LABELS.en;
  return {
    outputs: [
      { label: L.harmonies, value: '6', highlight: true },
      { label: L.colors, value: '5' },
      { label: L.exports, value: 'CSS + Tailwind + JSON' },
    ],
    note: L.note,
  };
}

const XML_LABELS = {
  en: {
    modes: 'Modes',
    indent: 'Indent options',
    safety: 'DOCTYPE / XXE safety',
    note: 'Preview only - use the interactive tool above: format with 2-space, 4-space or tab indent, minify, validate well-formedness with exact line and column errors, convert XML to JSON, syntax-highlighted output, copy and .xml download, sample XML and file upload. DOCTYPE declarations are refused for XXE safety.',
  },
  es: {
    modes: 'Modos',
    indent: 'Opciones de sangría',
    safety: 'Seguridad DOCTYPE / XXE',
    note: 'Solo vista previa - usa la herramienta interactiva: formatea con sangría de 2 espacios, 4 espacios o tabulación, minifica, valida la buena formación con errores exactos de línea y columna, convierte XML a JSON, salida con resaltado de sintaxis, copiar y descargar .xml, XML de ejemplo y subida de archivos. Las declaraciones DOCTYPE se rechazan por seguridad XXE.',
  },
};

export function xmlStats(v, lang = 'en') {
  const L = XML_LABELS[lang] || XML_LABELS.en;
  return {
    outputs: [
      { label: L.modes, value: '4', highlight: true },
      { label: L.indent, value: '3' },
      { label: L.safety, value: lang === 'es' ? 'Sin DOCTYPE' : 'No DOCTYPE' },
    ],
    note: L.note,
  };
}

const YAML_LABELS = {
  en: {
    directions: 'Directions',
    indent: 'JSON indent options',
    docs: 'Multi-document support',
    note: 'Preview only - use the interactive converter above: convert YAML to JSON and JSON to YAML live, multi-document files become JSON arrays, exact line and column errors, sample Kubernetes and Docker Compose files, copy and download, and file upload. Nothing leaves your browser.',
  },
  es: {
    directions: 'Direcciones',
    indent: 'Opciones de sangría JSON',
    docs: 'Soporte multidocumento',
    note: 'Solo vista previa - usa el conversor interactivo: convierte YAML a JSON y JSON a YAML en vivo, los archivos multidocumento se vuelven arreglos JSON, errores exactos de línea y columna, archivos de ejemplo de Kubernetes y Docker Compose, copiar y descargar, y subida de archivos. Nada sale de tu navegador.',
  },
};

export function yamlStats(v, lang = 'en') {
  const L = YAML_LABELS[lang] || YAML_LABELS.en;
  return {
    outputs: [
      { label: L.directions, value: '2', highlight: true },
      { label: L.indent, value: '3' },
      { label: L.docs, value: lang === 'es' ? 'Sí, con ---' : 'Yes, with ---' },
    ],
    note: L.note,
  };
}

const CSS_MINIFIER_LABELS = {
  en: {
    modes: 'Modes',
    options: 'Minify options',
    safety: 'Calc and strings',
    note: 'Preview only - use the interactive tool above: minify or beautify live, with 5 toggles (remove comments, keep license comments, shorten hex colors, drop zero units, remove empty rules), .css file upload, copy and download, and live before and after counts.',
  },
  es: {
    modes: 'Modos',
    options: 'Opciones de minificación',
    safety: 'Calc y cadenas',
    note: 'Solo vista previa - usa la herramienta interactiva: minifica o embellece en vivo, con 5 opciones (quitar comentarios, conservar comentarios de licencia, acortar colores hex, quitar unidades de los ceros, eliminar reglas vacías), subida de archivos .css, copiar y descargar, y conteos en vivo de antes y después.',
  },
};

export function cssMinifierStats(v, lang = 'en') {
  const L = CSS_MINIFIER_LABELS[lang] || CSS_MINIFIER_LABELS.en;
  return {
    outputs: [
      { label: L.modes, value: '2', highlight: true },
      { label: L.options, value: '5' },
      { label: L.safety, value: lang === 'es' ? 'Protegidos' : 'Protected' },
    ],
    note: L.note,
  };
}

const JS_MINIFIER_LABELS = {
  en: {
    modes: 'Modes',
    options: 'Minify options',
    engine: 'Engine',
    note: 'Preview only - use the interactive tool above: minify or beautify live with Terser, with 4 toggles (mangle names, compress, drop console calls, keep license comments), .js file upload, copy and download, parse errors shown, and live before and after byte counts.',
  },
  es: {
    modes: 'Modos',
    options: 'Opciones de minificación',
    engine: 'Motor',
    note: 'Solo vista previa - usa la herramienta interactiva: minifica o embellece en vivo con Terser, con 4 opciones (acortar nombres, comprimir, quitar llamadas a console, conservar comentarios de licencia), subida de archivos .js, copiar y descargar, errores de sintaxis visibles, y conteos en vivo de bytes antes y después.',
  },
};

export function jsMinifierStats(v, lang = 'en') {
  const L = JS_MINIFIER_LABELS[lang] || JS_MINIFIER_LABELS.en;
  return {
    outputs: [
      { label: L.modes, value: '2', highlight: true },
      { label: L.options, value: '4' },
      { label: L.engine, value: 'Terser' },
    ],
    note: L.note,
  };
}

const HTML_MINIFIER_LABELS = {
  en: {
    modes: 'Modes',
    options: 'Minify options',
    engine: 'Engine',
    note: 'Preview only - use the interactive tool above: minify or beautify live with a tag-aware scanner (comments, whitespace, optional tags, attribute quotes, boolean attributes), <pre>, <textarea>, <script> and <style> contents preserved verbatim, conditional comments kept, .html file upload, copy and download, and live before and after byte counts.',
  },
  es: {
    modes: 'Modos',
    options: 'Opciones de minificación',
    engine: 'Motor',
    note: 'Solo vista previa - usa la herramienta interactiva: minifica o embellece en vivo con un escáner que entiende etiquetas (comentarios, espacios, etiquetas opcionales, comillas de atributos, atributos booleanos), contenidos de <pre>, <textarea>, <script> y <style> intactos, comentarios condicionales conservados, subida de archivos .html, copiar y descargar, y conteos en vivo de bytes antes y después.',
  },
};

export function htmlMinifierStats(v, lang = 'en') {
  const L = HTML_MINIFIER_LABELS[lang] || HTML_MINIFIER_LABELS.en;
  return {
    outputs: [
      { label: L.modes, value: '2', highlight: true },
      { label: L.options, value: '5' },
      { label: L.engine, value: 'Built-in scanner' },
    ],
    note: L.note,
  };
}

const HTML_TO_TEXT_LABELS = {
  en: {
    features: 'Extraction features',
    options: 'Options',
    engine: 'Engine',
    note: 'Preview only - use the interactive converter above: paste HTML or upload an .html file and get clean plain text live (block separation, bullets and numbered lists, tab-separated table rows, link URLs, image alt text, entity decoding, script and style stripped), with copy, .txt download and live character, word, line and tag counts. Everything runs in your browser.',
  },
  es: {
    features: 'Funciones de extracción',
    options: 'Opciones',
    engine: 'Motor',
    note: 'Solo vista previa - usa el conversor interactivo: pega HTML o sube un archivo .html y obtén texto plano limpio al instante (separación de bloques, listas con viñetas y números, filas de tabla separadas por tabulaciones, URLs de enlaces, texto alt de imágenes, decodificación de entidades, script y style eliminados), con copiar, descarga .txt y conteos en vivo de caracteres, palabras, líneas y etiquetas. Todo corre en tu navegador.',
  },
};

export function htmlToTextStats(v, lang = 'en') {
  const L = HTML_TO_TEXT_LABELS[lang] || HTML_TO_TEXT_LABELS.en;
  return {
    outputs: [
      { label: L.features, value: '8', highlight: true },
      { label: L.options, value: '3' },
      { label: L.engine, value: 'Built-in scanner' },
    ],
    note: L.note,
  };
}

const JSON_TO_XML_LABELS = {
  en: {
    features: 'Conversion features',
    options: 'Options',
    engine: 'Engine',
    note: 'Preview only - use the interactive converter above: paste JSON or upload a .json file and get well-formed XML live (configurable root and item element names, @attribute and #text support, three null modes, XML declaration and indent options, invalid key repair with warnings, exact line and column JSON errors), with copy, .xml download and live element, attribute and depth counts. Everything runs in your browser.',
  },
  es: {
    features: 'Funciones de conversión',
    options: 'Opciones',
    engine: 'Motor',
    note: 'Solo vista previa - usa el conversor interactivo: pega JSON o sube un archivo .json y obtén XML bien formado al instante (nombres de elemento raíz e ítem configurables, soporte de @atributo y #text, tres modos de nulo, declaración XML y opciones de sangría, reparación de claves inválidas con avisos, errores JSON con línea y columna exactas), con copiar, descarga .xml y conteos en vivo de elementos, atributos y profundidad. Todo corre en tu navegador.',
  },
};

export function jsonToXmlStats(v, lang = 'en') {
  const L = JSON_TO_XML_LABELS[lang] || JSON_TO_XML_LABELS.en;
  return {
    outputs: [
      { label: L.features, value: '10', highlight: true },
      { label: L.options, value: '6' },
      { label: L.engine, value: 'Built-in converter' },
    ],
    note: L.note,
  };
}

const IMAGE_BASE64_LABELS = {
  en: {
    formats: 'Image formats',
    outputs: 'Output snippets',
    reencode: 'Smaller re-encode',
    note: 'Preview only - use the interactive converter above: drag in a PNG, JPG, GIF, WebP, SVG, BMP or ICO, or paste from the clipboard, and get the Base64 string, data URI, HTML img tag, CSS background and Markdown snippet, with file size, Base64 size and overhead stats, an optional JPEG/WebP re-encode that shrinks the output, and a decoder that turns Base64 back into a downloadable image. Everything runs in your browser.',
  },
  es: {
    formats: 'Formatos de imagen',
    outputs: 'Fragmentos de salida',
    reencode: 'Recodificación más pequeña',
    note: 'Solo vista previa - usa el conversor interactivo: arrastra un PNG, JPG, GIF, WebP, SVG, BMP o ICO, o pega desde el portapapeles, y obtén la cadena Base64, la URI de datos, la etiqueta img HTML, el fondo CSS y el fragmento Markdown, con estadísticas de tamaño de archivo, tamaño Base64 y sobrecarga, una recodificación opcional a JPEG/WebP que reduce la salida, y un decodificador que convierte Base64 de vuelta en una imagen descargable. Todo corre en tu navegador.',
  },
};

export function imageBase64Stats(v, lang = 'en') {
  const L = IMAGE_BASE64_LABELS[lang] || IMAGE_BASE64_LABELS.en;
  return {
    outputs: [
      { label: L.formats, value: '7', highlight: true },
      { label: L.outputs, value: '5' },
      { label: L.reencode, value: lang === 'es' ? 'Sí' : 'Yes' },
    ],
    note: L.note,
  };
}

const SQL_FORMATTER_LABELS = {
  en: {
    dialects: 'Dialects',
    options: 'Format options',
    privacy: 'Privacy',
    note: 'Preview only - use the interactive formatter above: paste SQL or upload a .sql file, pick from 10 dialects (Standard SQL, MySQL, PostgreSQL, SQLite, SQL Server, Oracle PL/SQL, BigQuery, Snowflake, Redshift, MariaDB), choose the indent, keyword case and line-break style, or collapse to one line with minify mode. Parse errors show the formatter\'s own message and return no output. Everything runs in your browser.',
  },
  es: {
    dialects: 'Dialectos',
    options: 'Opciones de formato',
    privacy: 'Privacidad',
    note: 'Solo vista previa - usa el formateador interactivo: pega SQL o sube un archivo .sql, elige entre 10 dialectos (SQL estándar, MySQL, PostgreSQL, SQLite, SQL Server, Oracle PL/SQL, BigQuery, Snowflake, Redshift, MariaDB), elige la sangría, las mayúsculas de palabras clave y el estilo de saltos de línea, o colapsa a una línea con el modo minificar. Los errores de análisis muestran el mensaje del formateador y no devuelven salida. Todo corre en tu navegador.',
  },
};

export function sqlFormatterStats(v, lang = 'en') {
  const L = SQL_FORMATTER_LABELS[lang] || SQL_FORMATTER_LABELS.en;
  return {
    outputs: [
      { label: L.dialects, value: '10', highlight: true },
      { label: L.options, value: '6' },
      { label: L.privacy, value: lang === 'es' ? 'Local' : 'Local only' },
    ],
    note: L.note,
  };
}

const PASSWORD_STRENGTH_LABELS = {
  en: {
    score: 'Strength score',
    entropy: 'Entropy',
    scenarios: 'Crack-time scenarios',
    note: 'Preview only - type a password above to see its live score, entropy in bits, crack-time estimates for 4 attack scenarios, an 8-point checklist and specific improvement tips. Everything runs in your browser.',
  },
  es: {
    score: 'Puntaje de fortaleza',
    entropy: 'Entropía',
    scenarios: 'Escenarios de descifrado',
    note: 'Solo vista previa - escribe una contraseña arriba para ver su puntaje en vivo, su entropía en bits, estimaciones de tiempo de descifrado para 4 escenarios de ataque, una lista de 8 puntos y consejos específicos de mejora. Todo corre en tu navegador.',
  },
};

export function passwordStrengthStats(v, lang = 'en') {
  const L = PASSWORD_STRENGTH_LABELS[lang] || PASSWORD_STRENGTH_LABELS.en;
  return {
    outputs: [
      { label: L.score, value: '0-100', highlight: true },
      { label: L.entropy, value: 'bits' },
      { label: L.scenarios, value: '4' },
    ],
    note: L.note,
  };
}

const HASH_LABELS = {
  en: {
    hashes: 'Hashes per input',
    modes: 'Text, file and HMAC',
    verify: 'Compare and verify',
    note: 'Preview only - use the interactive generator above: type or paste text, or drop a file, and get MD5, SHA-1, SHA-256, SHA-384 and SHA-512 at once, in hex or Base64, with optional HMAC and a compare mode that checks a pasted hash. Everything runs in your browser.',
  },
  es: {
    hashes: 'Hashes por entrada',
    modes: 'Texto, archivo y HMAC',
    verify: 'Comparar y verificar',
    note: 'Solo vista previa - usa el generador interactivo: escribe o pega texto, o suelta un archivo, y obtén MD5, SHA-1, SHA-256, SHA-384 y SHA-512 a la vez, en hex o Base64, con HMAC opcional y un modo de comparación que verifica un hash pegado. Todo corre en tu navegador.',
  },
};

export function hashStats(v, lang = 'en') {
  const L = HASH_LABELS[lang] || HASH_LABELS.en;
  return {
    outputs: [
      { label: L.hashes, value: '5', highlight: true },
      { label: L.modes, value: lang === 'es' ? 'Sí' : 'Yes' },
      { label: L.verify, value: lang === 'es' ? 'Sí' : 'Yes' },
    ],
    note: L.note,
  };
}

const ASCII_ART_LABELS = {
  en: {
    modes: 'Image and text modes',
    sets: 'Character sets',
    color: 'Color and monochrome',
    note: 'Preview only - use the interactive generator above: drop, paste or pick an image (PNG, JPG, WebP, GIF) and turn it into text art, or type a word and get an ASCII banner. Width 40 to 200 characters, 4 character sets, invert, color mode, brightness and contrast, with copy, download as .txt and download as PNG. Everything runs in your browser.',
  },
  es: {
    modes: 'Modos de imagen y texto',
    sets: 'Conjuntos de caracteres',
    color: 'Color y monocromo',
    note: 'Solo vista previa - usa el generador interactivo: suelta, pega o elige una imagen (PNG, JPG, WebP, GIF) y conviértela en arte de texto, o escribe una palabra y obtén un banner ASCII. Ancho de 40 a 200 caracteres, 4 conjuntos de caracteres, invertir, modo color, brillo y contraste, con copiar, descargar como .txt y descargar como PNG. Todo corre en tu navegador.',
  },
};

export function asciiArtStats(v, lang = 'en') {
  const L = ASCII_ART_LABELS[lang] || ASCII_ART_LABELS.en;
  return {
    outputs: [
      { label: L.modes, value: '2', highlight: true },
      { label: L.sets, value: '4' },
      { label: L.color, value: lang === 'es' ? 'Sí' : 'Yes' },
    ],
    note: L.note,
  };
}

const MARKDOWN_TABLE_LABELS = {
  en: {
    grid: 'Editable grid',
    import: 'CSV, TSV and Markdown import',
    preview: 'Live rendered preview',
    note: 'Preview only - use the interactive generator above: type into the spreadsheet-style grid, add or remove rows and columns, set per-column alignment, or paste CSV, TSV or an existing Markdown table to fill it. The padded Markdown output and a live rendered preview update as you type, with copy and download as .md. Everything runs in your browser.',
  },
  es: {
    grid: 'Cuadrícula editable',
    import: 'Importación de CSV, TSV y Markdown',
    preview: 'Vista previa en vivo',
    note: 'Solo vista previa - usa el generador interactivo: escribe en la cuadrícula estilo hoja de cálculo, agrega o quita filas y columnas, fija la alineación por columna, o pega CSV, TSV o una tabla Markdown existente para llenarla. La salida Markdown y una vista previa en vivo se actualizan al escribir, con copiar y descargar como .md. Todo corre en tu navegador.',
  },
};

export function markdownTableStats(v, lang = 'en') {
  const L = MARKDOWN_TABLE_LABELS[lang] || MARKDOWN_TABLE_LABELS.en;
  return {
    outputs: [
      { label: L.grid, value: lang === 'es' ? 'Sí' : 'Yes', highlight: true },
      { label: L.import, value: lang === 'es' ? 'Sí' : 'Yes' },
      { label: L.preview, value: lang === 'es' ? 'Sí' : 'Yes' },
    ],
    note: L.note,
  };
}

const XML_TO_JSON_LABELS = {
  en: {
    mapping: 'Attribute and text mapping',
    options: 'Attribute style, root unwrap, type inference',
    safety: 'DOCTYPE / XXE safety',
    note: 'Preview only - use the interactive converter above: paste XML or upload a .xml or .txt file and get live JSON with your choice of attribute style (@name keys or a grouped @attributes object), a configurable text key, root unwrap, type inference for numbers and booleans, 2-space, 4-space or minified indent, and namespace prefix handling. Well-formedness is validated with exact line and column errors, CDATA becomes plain text, and copy and download as .json are included. Everything runs in your browser.',
  },
  es: {
    mapping: 'Mapeo de atributos y texto',
    options: 'Estilo de atributos, quitar raíz, inferencia de tipos',
    safety: 'Seguridad DOCTYPE / XXE',
    note: 'Solo vista previa - usa el convertidor interactivo: pega XML o sube un archivo .xml o .txt y obtén JSON en vivo con el estilo de atributos que elijas (claves @nombre o un objeto @attributes agrupado), una clave de texto configurable, quitar el elemento raíz, inferencia de tipos para números y booleanos, sangría de 2 espacios, 4 espacios o minificada, y manejo de prefijos de espacio de nombres. La buena formación se valida con errores exactos de línea y columna, CDATA se vuelve texto simple, y copiar y descargar como .json están incluidos. Todo corre en tu navegador.',
  },
};

const READABILITY_LABELS = {
  en: {
    flesch: 'Flesch Reading Ease',
    grade: 'Flesch-Kincaid Grade Level',
    fog: 'Gunning Fog Index',
    spanish: 'Fernandez-Huerta (Spanish)',
    note: 'Preview only - use the interactive checker above: paste or upload text and get six readability formulas at once (Flesch Reading Ease, Flesch-Kincaid Grade, Gunning Fog, SMOG, Coleman-Liau and ARI), live counts, a long-sentence map and a target-audience check. Everything runs in your browser.',
  },
  es: {
    flesch: 'Facilidad de lectura de Flesch',
    grade: 'Nivel de grado Flesch-Kincaid',
    fog: 'Índice de niebla de Gunning',
    spanish: 'Fernández-Huerta (español)',
    note: 'Solo vista previa - usa el comprobador interactivo: pega o sube texto y obtén seis fórmulas de legibilidad a la vez (Facilidad de lectura de Flesch, Grado Flesch-Kincaid, Niebla de Gunning, SMOG, Coleman-Liau y ARI), conteos en vivo, un mapa de oraciones largas y una revisión por público objetivo. Todo corre en tu navegador.',
  },
};

export function readabilityStats(v, lang = 'en') {
  const L = READABILITY_LABELS[lang] || READABILITY_LABELS.en;
  const a = analyzeText((v && v.text) || '');
  const fmtScore = (x) => (x == null ? '-' : String(x));
  return {
    outputs: [
      { label: L.flesch, value: fmtScore(a.flesch), highlight: true },
      { label: L.grade, value: fmtScore(a.fleschKincaid) },
      { label: L.fog, value: fmtScore(a.fog) },
      { label: L.spanish, value: fmtScore(a.fernandezHuerta) },
    ],
    note: L.note,
  };
}

export function xmlToJsonStats(v, lang = 'en') {
  const L = XML_TO_JSON_LABELS[lang] || XML_TO_JSON_LABELS.en;
  return {
    outputs: [
      { label: L.mapping, value: lang === 'es' ? 'Sí' : 'Yes', highlight: true },
      { label: L.options, value: lang === 'es' ? 'Sí' : 'Yes' },
      { label: L.safety, value: lang === 'es' ? 'Sin DOCTYPE' : 'No DOCTYPE' },
    ],
    note: L.note,
  };
}

const JSON_TO_YAML_LABELS = {
  en: {
    directions: 'Directions',
    indent: 'Indent options',
    styles: 'YAML styles',
    note: 'Preview only - use the interactive converter above: paste JSON or upload a .json file and get live YAML with 2 or 4 space indent, alphabetical key sorting, block or flow style, exact JSON parse errors with line and column, copy and .yaml download, and live key, line and character counts. Nothing leaves your browser.',
  },
  es: {
    directions: 'Direcciones',
    indent: 'Opciones de sangría',
    styles: 'Estilos YAML',
    note: 'Solo vista previa - usa el conversor interactivo: pega JSON o sube un archivo .json y obtén YAML en vivo con sangría de 2 o 4 espacios, orden alfabético de claves, estilo de bloque o de flujo, errores exactos de JSON con línea y columna, copiar y descarga .yaml, y conteos en vivo de claves, líneas y caracteres. Nada sale de tu navegador.',
  },
};

export function jsonToYamlStats(v, lang = 'en') {
  const L = JSON_TO_YAML_LABELS[lang] || JSON_TO_YAML_LABELS.en;
  return {
    outputs: [
      { label: L.directions, value: '1', highlight: true },
      { label: L.indent, value: '2' },
      { label: L.styles, value: lang === 'es' ? 'Bloque + flujo' : 'Block + flow' },
    ],
    note: L.note,
  };
}

const BINARY_LABELS = {
  en: {
    directions: 'Directions',
    encodings: 'Encodings',
    views: 'Byte views',
    note: 'Preview only - use the interactive converter above: type text or paste binary and get the result live, with auto-detect direction, 8-bit UTF-8 or 7-bit ASCII, space, comma or no separators, a byte table with binary, hex and decimal for every character, exact error positions, copy and .txt download. Nothing leaves your browser.',
  },
  es: {
    directions: 'Direcciones',
    encodings: 'Codificaciones',
    views: 'Vistas de bytes',
    note: 'Solo vista previa - usa el conversor interactivo: escribe texto o pega binario y obtén el resultado en vivo, con detección automática de dirección, UTF-8 de 8 bits o ASCII de 7 bits, separadores de espacio, coma o ninguno, una tabla de bytes con binario, hex y decimal por cada carácter, posiciones exactas de errores, copiar y descarga .txt. Nada sale de tu navegador.',
  },
};

export function binaryStats(v, lang = 'en') {
  const L = BINARY_LABELS[lang] || BINARY_LABELS.en;
  return {
    outputs: [
      { label: L.directions, value: '2', highlight: true },
      { label: L.encodings, value: lang === 'es' ? 'UTF-8 + ASCII' : 'UTF-8 + ASCII' },
      { label: L.views, value: '3' },
    ],
    note: L.note,
  };
}

const DEDUPE_LABELS = {
  en: {
    modes: 'Modes',
    options: 'Cleanup options',
    formats: 'Input formats',
    note: 'Preview only - use the interactive tool above: paste a list and remove duplicate lines live, with four modes (keep first, keep last, only lines that appear once, only repeated lines), ignore-case, trim, normalize spaces, remove empty lines and A to Z sorting, live stats, a removed-lines audit with counts, copy and .txt download, and .txt/.csv upload. Nothing leaves your browser.',
  },
  es: {
    modes: 'Modos',
    options: 'Opciones de limpieza',
    formats: 'Formatos de entrada',
    note: 'Solo vista previa - usa la herramienta interactiva: pega una lista y elimina líneas duplicadas en vivo, con cuatro modos (conservar la primera, conservar la última, solo líneas que aparecen una vez, solo líneas repetidas), ignorar mayúsculas, recortar, normalizar espacios, eliminar líneas vacías y ordenar de la A a la Z, estadísticas en vivo, auditoría de líneas eliminadas con conteos, copiar y descarga .txt, y subida de .txt/.csv. Nada sale de tu navegador.',
  },
};

export function dedupeStats(v, lang = 'en') {
  const L = DEDUPE_LABELS[lang] || DEDUPE_LABELS.en;
  return {
    outputs: [
      { label: L.modes, value: '4', highlight: true },
      { label: L.options, value: '6' },
      { label: L.formats, value: lang === 'es' ? 'Texto + .txt + .csv' : 'Text + .txt + .csv' },
    ],
    note: L.note,
  };
}

const ROT13_LABELS = {
  en: {
    variants: 'Cipher variants',
    shifts: 'Caesar shifts',
    cracker: 'Cracker tries',
    note: 'Preview only - use the interactive tool above: type and watch ROT13, ROT5, ROT18, ROT47 or any Caesar shift from 0 to 25 transform your text live, with an encode/decode toggle, a brute-force cracker that tries all 25 shifts and ranks them by English-likeness, a ROT13 letter-pair wheel, sample texts, copy and .txt download, and swap. Nothing leaves your browser. ROT13 is obfuscation, not encryption.',
  },
  es: {
    variants: 'Variantes de cifrado',
    shifts: 'Desplazamientos César',
    cracker: 'Intentos del descifrador',
    note: 'Solo vista previa - usa la herramienta interactiva: escribe y mira cómo ROT13, ROT5, ROT18, ROT47 o cualquier desplazamiento César de 0 a 25 transforma tu texto en vivo, con interruptor de codificar/decodificar, un descifrador de fuerza bruta que prueba los 25 desplazamientos y los ordena por parecido al inglés, una rueda de pares de letras ROT13, textos de ejemplo, copiar y descarga .txt, e intercambio. Nada sale de tu navegador. ROT13 es ofuscación, no cifrado.',
  },
};

export function rot13Stats(v, lang = 'en') {
  const L = ROT13_LABELS[lang] || ROT13_LABELS.en;
  return {
    outputs: [
      { label: L.variants, value: '5', highlight: true },
      { label: L.shifts, value: '26' },
      { label: L.cracker, value: '25' },
    ],
    note: L.note,
  };
}

const ISBN_LABELS = {
  en: {
    formats: 'ISBN formats',
    checks: 'Checksum checks',
    groups: 'Groups in table',
    note: 'Preview only - use the interactive tool above: validate one ISBN or a bulk list of up to 100, convert ISBN-10 to ISBN-13 and back, compute a missing check digit, look up the registration group, and preview the EAN-13 barcode of any valid ISBN-13. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    formats: 'Formatos ISBN',
    checks: 'Verificaciones de suma',
    groups: 'Grupos en la tabla',
    note: 'Solo vista previa - usa la herramienta interactiva: valida un ISBN o una lista de hasta 100, convierte de ISBN-10 a ISBN-13 y viceversa, calcula un dígito de control faltante, consulta el grupo de registro y previsualiza el código de barras EAN-13 de cualquier ISBN-13 válido. Todo corre en tu navegador, nada se sube.',
  },
};

export function isbnStats(v, lang = 'en') {
  const L = ISBN_LABELS[lang] || ISBN_LABELS.en;
  return {
    outputs: [
      { label: L.formats, value: '2', highlight: true },
      { label: L.checks, value: '2' },
      { label: L.groups, value: '12' },
    ],
    note: L.note,
  };
}

const TEXT_REPEATER_LABELS = {
  en: {
    copies: 'Max copies',
    cap: 'Output cap',
    graphemes: 'Grapheme-safe',
    note: 'Preview only - use the interactive tool above: repeat any text 1 to 10,000 times with separators, numbering and a trailing separator, live character, word, line and byte counts, exact output-size math, copy and .txt download. Repetition is grapheme-cluster safe, so emoji, flags and skin-tone modifiers never split in half. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    copies: 'Copias máximas',
    cap: 'Límite de salida',
    graphemes: 'Seguro con grafemas',
    note: 'Solo vista previa - usa la herramienta interactiva: repite cualquier texto de 1 a 10.000 veces con separadores, numeración y separador final, conteos en vivo de caracteres, palabras, líneas y bytes, cálculo exacto del tamaño de salida, copia y descarga .txt. La repetición es segura por grupo de grafemas, así que los emoji, las banderas y los modificadores de tono de piel nunca se parten por la mitad. Todo corre en tu navegador, nada se sube.',
  },
};

export function textRepeaterStats(v, lang = 'en') {
  const L = TEXT_REPEATER_LABELS[lang] || TEXT_REPEATER_LABELS.en;
  return {
    outputs: [
      { label: L.copies, value: '10,000', highlight: true },
      { label: L.cap, value: '500,000 chars' },
      { label: L.graphemes, value: 'Yes' },
    ],
    note: L.note,
  };
}

const CC_VALIDATOR_LABELS = {
  en: {
    networks: 'Networks detected',
    check: 'Checksum',
    bulk: 'Bulk mode',
    note: 'Preview only - use the interactive tool above: validate one card number or a bulk list of up to 100 with the Luhn (mod 10) checksum, network detection from the IIN/BIN prefix for Visa, Mastercard, Amex, Discover, JCB, Diners Club, UnionPay, Maestro, Mir and RuPay, per-network length rules, security-code name and length, BIN display, expected digit grouping with auto-formatting, and the full Luhn working step by step. A pass means correctly formed only: it does not prove the card is real, active, funded or issued. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    networks: 'Redes detectadas',
    check: 'Suma de control',
    bulk: 'Modo masivo',
    note: 'Solo vista previa - usa la herramienta interactiva: valida un número de tarjeta o una lista masiva de hasta 100 con la suma de control de Luhn (mod 10), detección de red por el prefijo IIN/BIN para Visa, Mastercard, Amex, Discover, JCB, Diners Club, UnionPay, Maestro, Mir y RuPay, reglas de longitud por red, nombre y longitud del código de seguridad, visualización del BIN, agrupación de dígitos esperada con formato automático, y el cálculo de Luhn completo paso a paso. Un aprobado significa solo bien formado: no prueba que la tarjeta sea real, activa, tenga fondos o haya sido emitida. Todo corre en tu navegador, nada se sube.',
  },
};

export function ccValidatorStats(v, lang = 'en') {
  const L = CC_VALIDATOR_LABELS[lang] || CC_VALIDATOR_LABELS.en;
  return {
    outputs: [
      { label: L.networks, value: '10', highlight: true },
      { label: L.check, value: 'Luhn (mod 10)' },
      { label: L.bulk, value: '100 lines' },
    ],
    note: L.note,
  };
}

const ROUTING_NUMBER_LABELS = {
  en: {
    districts: 'Federal Reserve districts',
    check: 'Check rule',
    bulk: 'Bulk mode',
    note: 'Preview only - use the interactive tool above: validate one 9-digit ABA routing number with the 3-7-1 weighted mod-10 checksum, compute the 9th check digit from 8 digits, decode the first two digits into the Federal Reserve district (01 Boston through 12 San Francisco, plus the 21-32 thrift, 61-72 electronic and 80 traveller\u2019s cheques ranges), and see the full 3-7-1 working step by step. A pass means correctly formed only: it does not prove the number is assigned to a real bank. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    districts: 'Distritos de la Reserva Federal',
    check: 'Regla de control',
    bulk: 'Modo masivo',
    note: 'Solo vista previa - usa la herramienta interactiva: valida un número de ruta ABA de 9 dígitos con la suma ponderada 3-7-1 (mod 10), calcula el 9.º dígito de control a partir de 8 dígitos, decodifica los dos primeros dígitos en el distrito de la Reserva Federal (01 Boston hasta 12 San Francisco, más los rangos 21-32 de ahorro, 61-72 electrónico y 80 de cheques de viajero), y ve el cálculo 3-7-1 completo paso a paso. Un aprobado significa solo bien formado: no prueba que el número esté asignado a un banco real. Todo corre en tu navegador, nada se sube.',
  },
};

export function routingNumberStats(v, lang = 'en') {
  const L = ROUTING_NUMBER_LABELS[lang] || ROUTING_NUMBER_LABELS.en;
  return {
    outputs: [
      { label: L.districts, value: '12', highlight: true },
      { label: L.check, value: '3-7-1 (mod 10)' },
      { label: L.bulk, value: '100 lines' },
    ],
    note: L.note,
  };
}

const SWIFT_BIC_LABELS = {
  en: {
    countries: 'ISO country codes',
    structure: 'BIC structure',
    bulk: 'Bulk mode',
    note: 'Preview only - use the interactive tool above: validate one 8- or 11-character SWIFT/BIC code against the ISO 9362 structure, decode the bank code, country code (with country name from ISO 3166-1), location code and branch code, flag test BICs and passive participants, and see the full field-by-field breakdown. A pass means correctly formed only: a BIC has no check digit, so it does not prove the bank exists or is registered with SWIFT. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    countries: 'Códigos de país ISO',
    structure: 'Estructura BIC',
    bulk: 'Modo masivo',
    note: 'Solo vista previa - usa la herramienta interactiva: valida un código SWIFT/BIC de 8 u 11 caracteres con la estructura ISO 9362, decodifica el código de banco, el código de país (con nombre de país de ISO 3166-1), el código de ubicación y el código de sucursal, marca los BIC de prueba y los participantes pasivos, y ve el desglose campo por campo. Un aprobado significa solo bien formado: un BIC no tiene dígito de control, así que no prueba que el banco exista o esté registrado en SWIFT. Todo corre en tu navegador, nada se sube.',
  },
};

export function swiftBicStats(v, lang = 'en') {
  const L = SWIFT_BIC_LABELS[lang] || SWIFT_BIC_LABELS.en;
  return {
    outputs: [
      { label: L.countries, value: '249', highlight: true },
      { label: L.structure, value: 'ISO 9362' },
      { label: L.bulk, value: '100 lines' },
    ],
    note: L.note,
  };
}

const LOAN_PAYOFF_LABELS = {
  en: {
    months: 'Sample payoff time',
    interest: 'Sample total interest',
    modes: 'Calculator modes',
    note: 'Preview only - use the interactive tool above: enter the balance you owe today, the APR and your monthly payment to see your payoff date, the number of payments, the total interest and a year-by-year schedule. Add an extra amount each month or a one-off payment now to see exactly how many months and how much interest it saves, or switch modes to find the payment that clears the loan by the date you pick. A $10,000 loan at 9% APR with $250 a month takes 48 payments and costs $1,933.88 in interest; at $300 a month it takes 39 payments and costs $1,550.66. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    months: 'Tiempo de pago del ejemplo',
    interest: 'Intereses totales del ejemplo',
    modes: 'Modos de la calculadora',
    note: 'Solo vista previa - usa la herramienta interactiva: escribe el saldo que debes hoy, la APR y tu pago mensual para ver tu fecha de liquidación, el número de pagos, los intereses totales y una tabla año por año. Añade una cantidad extra cada mes o un pago único ahora para ver exactamente cuántos meses y cuánto interés ahorra, o cambia de modo para encontrar el pago que liquida el préstamo en la fecha que elijas. Un préstamo de $10,000 al 9% APR con $250 al mes tarda 48 pagos y cuesta $1,933.88 en intereses; con $300 al mes tarda 39 pagos y cuesta $1,550.66. Todo corre en tu navegador, nada se sube.',
  },
};

export function loanPayoffStats(v, lang = 'en') {
  const L = LOAN_PAYOFF_LABELS[lang] || LOAN_PAYOFF_LABELS.en;
  return {
    outputs: [
      { label: L.months, value: '48 months', highlight: true },
      { label: L.interest, value: '$1,933.88' },
      { label: L.modes, value: '2 modes' },
    ],
    note: L.note,
  };
}

const SLUG_LABELS = {
  en: {
    sample: 'Sample slug',
    modes: 'Modes',
    stopWords: 'Stop-word lists',
    note: 'Preview only - use the interactive tool above: type a title and watch the slug appear live, with accents transliterated (Café becomes cafe), punctuation and emoji stripped, and spaces collapsed to single hyphens. Switch the separator to underscores, keep capitals, drop stop words in English or Spanish, cap the length at a whole word, and preview the full URL. Bulk mode takes one title per line and makes repeats unique with -2 and -3 suffixes, with .txt and .csv download. Live checks warn past 75 characters, note removed stop words, and flag any year in the slug. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Slug de ejemplo',
    modes: 'Modos',
    stopWords: 'Listas de palabras vacías',
    note: 'Solo vista previa - usa la herramienta interactiva: escribe un título y mira cómo aparece el slug en vivo, con acentos convertidos (Café pasa a cafe), puntuación y emoji quitados, y espacios unidos en un solo guion. Cambia el separador a guiones bajos, conserva las mayúsculas, quita palabras vacías en inglés o español, limita la longitud en una palabra completa y mira la URL completa. El modo masivo toma un título por línea y hace únicos los repetidos con sufijos -2 y -3, con descarga .txt y .csv. Las comprobaciones en vivo avisan después de 75 caracteres, anotan las palabras vacías quitadas y marcan cualquier año en el slug. Todo corre en tu navegador, nada se sube.',
  },
};

export function slugStats(v, lang = 'en') {
  const L = SLUG_LABELS[lang] || SLUG_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: '10-best-cafe-recipes-2026', highlight: true },
      { label: L.modes, value: 'Single + bulk' },
      { label: L.stopWords, value: lang === 'es' ? 'Inglés + español' : 'English + Spanish' },
    ],
    note: L.note,
  };
}

const ROMAN_LABELS = {
  en: {
    sample: 'Sample: 1994',
    range: 'Range',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: type a number from 1 to 3999 and watch the Roman numeral appear live with its symbol breakdown, or paste a numeral and get the number back, with strict validation that flags non-standard forms such as IIII and suggests IV. Date mode turns a day, month and year into a dotted Roman date, for example 30/11/2026 becomes XXX.XI.MMXXVI. The 1 to 100 chart loads any row with one click, and batch mode converts one value per line in either direction. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 1994',
    range: 'Rango',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: escribe un número del 1 al 3999 y mira cómo aparece el número romano en vivo con su desglose de símbolos, o pega un numeral y obtén el número de vuelta, con validación estricta que marca formas no estándar como IIII y sugiere IV. El modo fecha convierte un día, un mes y un año en una fecha romana con puntos, por ejemplo 30/11/2026 se convierte en XXX.XI.MMXXVI. La tabla del 1 al 100 carga cualquier fila con un clic, y el modo masivo convierte un valor por línea en cualquier dirección. Todo corre en tu navegador, nada se sube.',
  },
};

export function romanStats(v, lang = 'en') {
  const L = ROMAN_LABELS[lang] || ROMAN_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'MCMXCIV', highlight: true },
      { label: L.range, value: '1 - 3999' },
      { label: L.modes, value: lang === 'es' ? 'Dos vías + fecha + masivo' : 'Two-way + date + batch' },
    ],
    note: L.note,
  };
}

const CLABE_LABELS = {
  en: {
    sample: 'Sample: 012345678901234568',
    bank: 'Bank',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste an 18-digit CLABE and see the verdict, the bank name from the Banxico SPEI participant list, the field-by-field breakdown and the full weighted-sum working step by step. The 17-digit mode computes the missing check digit, and bulk mode checks up to 100 CLABEs at once with .csv download. A valid check digit proves the number is well-formed only, never that the account exists or who owns it, so confirm the beneficiary name in your banking app before sending a SPEI transfer. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 012345678901234568',
    bank: 'Banco',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega una CLABE de 18 dígitos y ve el veredicto, el nombre del banco de la lista de participantes SPEI de Banxico, el desglose campo por campo y el cálculo completo de la suma ponderada paso a paso. El modo de 17 dígitos calcula el dígito de control faltante, y el modo masivo comprueba hasta 100 CLABEs a la vez con descarga .csv. Un dígito de control válido prueba solo que el número está bien formado, nunca que la cuenta exista ni de quién es, así que confirma el nombre del beneficiario en tu app bancaria antes de enviar una transferencia SPEI. Todo corre en tu navegador, nada se sube.',
  },
};

export function clabeStats(v, lang = 'en') {
  const L = CLABE_LABELS[lang] || CLABE_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.bank, value: 'BBVA México' },
      { label: L.modes, value: lang === 'es' ? 'Validar + dígito + masivo' : 'Validate + check digit + bulk' },
    ],
    note: L.note,
  };
}

const CURP_LABELS = {
  en: {
    sample: 'Sample: BOXW310820HNERXN09',
    birthdate: 'Birthdate',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste an 18-character CURP and see the verdict, the decoded birthdate, sex and birth state, the field-by-field breakdown and the full weighted-sum working step by step. The 17-character mode computes the missing check digit, and bulk mode checks up to 100 CURPs at once with .csv download. A valid check digit proves the CURP is well-formed only, never that the person exists, so only check a CURP you are entitled to handle. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: BOXW310820HNERXN09',
    birthdate: 'Fecha de nacimiento',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega una CURP de 18 caracteres y ve el veredicto, la fecha de nacimiento, el sexo y el estado de nacimiento decodificados, el desglose campo por campo y el cálculo completo de la suma ponderada paso a paso. El modo de 17 caracteres calcula el dígito de control faltante, y el modo masivo comprueba hasta 100 CURPs a la vez con descarga .csv. Un dígito de control válido prueba solo que la CURP está bien formada, nunca que la persona exista, así que solo comprueba una CURP que tengas derecho a manejar. Todo corre en tu navegador, nada se sube.',
  },
};

export function curpStats(v, lang = 'en') {
  const L = CURP_LABELS[lang] || CURP_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.birthdate, value: '1931-08-20' },
      { label: L.modes, value: lang === 'es' ? 'Validar + dígito + masivo' : 'Validate + check digit + bulk' },
    ],
    note: L.note,
  };
}

const RFC_LABELS = {
  en: {
    sample: 'Sample: GODE561231GR8',
    birthdate: 'Date',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a 12- or 13-character RFC and see the verdict, the decoded date, the field-by-field breakdown and the full weighted-sum working step by step. Check-digit mode computes the missing last character from an 11- or 12-character prefix, and bulk mode checks up to 100 RFCs at once with .csv download. A valid check digit proves the RFC is well-formed only, never that it is registered or active with the SAT, so only check an RFC you are entitled to handle. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: GODE561231GR8',
    birthdate: 'Fecha',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un RFC de 12 o 13 caracteres y ve el veredicto, la fecha decodificada, el desglose campo por campo y el cálculo completo de la suma ponderada paso a paso. El modo de dígito de control calcula el último carácter faltante desde un prefijo de 11 o 12 caracteres, y el modo masivo comprueba hasta 100 RFCs a la vez con descarga .csv. Un dígito de control válido prueba solo que el RFC está bien formado, nunca que esté registrado o activo ante el SAT, así que solo comprueba un RFC que tengas derecho a manejar. Todo corre en tu navegador, nada se sube.',
  },
};

export function rfcStats(v, lang = 'en') {
  const L = RFC_LABELS[lang] || RFC_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.birthdate, value: '1956-12-31' },
      { label: L.modes, value: lang === 'es' ? 'Validar + dígito + masivo' : 'Validate + check digit + bulk' },
    ],
    note: L.note,
  };
}

const ORCID_LABELS = {
  en: {
    sample: 'Sample: 0000-0002-1825-0097',
    total: 'Running total',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a 16-character ORCID iD and see the verdict, the step-by-step ISO 7064 MOD 11-2 working with the running total after every digit, and a link to the orcid.org profile page. Check-digit mode computes the missing last character from the first 15 digits, ISNI mode validates an ISNI with the same math, and bulk mode checks up to 100 iDs at once with .csv download. A valid check character proves the iD is correctly formed only, never that it is registered to a real researcher, so only check an iD you are entitled to handle. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 0000-0002-1825-0097',
    total: 'Total acumulado',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un ORCID iD de 16 caracteres y ve el veredicto, el cálculo ISO 7064 MOD 11-2 paso a paso con el total acumulado después de cada dígito, y un enlace a la página de perfil de orcid.org. El modo de dígito de control calcula el último carácter faltante desde los primeros 15 dígitos, el modo ISNI valida un ISNI con la misma matemática, y el modo masivo comprueba hasta 100 iDs a la vez con descarga .csv. Un dígito de control válido prueba solo que el iD está bien formado, nunca que esté registrado a nombre de un investigador real, así que solo comprueba un iD que tengas derecho a manejar. Todo corre en tu navegador, nada se sube.',
  },
};

export function orcidStats(v, lang = 'en') {
  const L = ORCID_LABELS[lang] || ORCID_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.total, value: '1314' },
      { label: L.modes, value: lang === 'es' ? 'Validar + dígito + ISNI + masivo' : 'Validate + check digit + ISNI + bulk' },
    ],
    note: L.note,
  };
}

const RUC_LABELS = {
  en: {
    sample: 'Sample: 20131312955',
    sum: 'Weighted sum',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste an 11-digit Peru RUC and see the verdict, the taxpayer type decoded from the prefix, and the step-by-step weighted-sum working with the product of every digit. Check-digit mode computes the missing last digit from the first 10 digits, and bulk mode checks up to 100 RUCs at once with .csv download. A valid check digit proves the RUC is correctly formed only, never that it is registered or active with SUNAT, so check the record on SUNAT Consulta RUC. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 20131312955',
    sum: 'Suma ponderada',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un RUC de Perú de 11 dígitos y ve el veredicto, el tipo de contribuyente decodificado del prefijo, y el cálculo completo de la suma ponderada paso a paso con el producto de cada dígito. El modo de dígito de control calcula el último dígito faltante desde los primeros 10 dígitos, y el modo masivo comprueba hasta 100 RUCs a la vez con descarga .csv. Un dígito de control válido prueba solo que el RUC está bien formado, nunca que esté registrado o activo ante la SUNAT, así que comprueba el registro en la Consulta RUC de la SUNAT. Todo corre en tu navegador, nada se sube.',
  },
};

export function rucStats(v, lang = 'en') {
  const L = RUC_LABELS[lang] || RUC_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.sum, value: '94' },
      { label: L.modes, value: lang === 'es' ? 'Validar + dígito + masivo' : 'Validate + check digit + bulk' },
    ],
    note: L.note,
  };
}

const PY_RUC_LABELS = {
  en: {
    sample: 'Sample: 80028061-0',
    sum: 'Weighted sum',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a Paraguay RUC and see the verdict, the holder type decoded from the base, and the step-by-step weighted-sum working with the product of every digit. Check-digit mode computes the missing last digit from the base alone, and bulk mode checks up to 100 RUCs at once with .csv download. A valid check digit proves the RUC is correctly formed only, never that it is registered or active with the DNIT, so check the record on the DNIT published RUC list. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 80028061-0',
    sum: 'Suma ponderada',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un RUC de Paraguay y ve el veredicto, el tipo de titular decodificado desde la base, y el cálculo completo de la suma ponderada paso a paso con el producto de cada dígito. El modo de dígito de control calcula el último dígito faltante solo con la base, y el modo masivo comprueba hasta 100 RUCs a la vez con descarga .csv. Un dígito de control válido prueba solo que el RUC está bien formado, nunca que esté registrado o activo ante la DNIT, así que comprueba el registro en la lista pública de RUC de la DNIT. Todo corre en tu navegador, nada se sube.',
  },
};

export function pyRucStats(v, lang = 'en') {
  const L = PY_RUC_LABELS[lang] || PY_RUC_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.sum, value: '144' },
      { label: L.modes, value: lang === 'es' ? 'Validar + dígito + masivo' : 'Validate + check digit + bulk' },
    ],
    note: L.note,
  };
}


const VE_RIF_LABELS = {
  en: {
    sample: 'Sample: J-30468971-3',
    sum: 'Weighted sum',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a Venezuela RIF and see the verdict, the holder type decoded from the letter, and the step-by-step weighted-sum working with the product of every digit. Check-digit mode computes the missing last digit from the letter plus eight digits, and bulk mode checks up to 100 RIFs at once with .csv download. A valid check digit proves the RIF is correctly formed only, never that it is registered or active with the SENIAT, so check the record with the SENIAT. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: J-30468971-3',
    sum: 'Suma ponderada',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un RIF de Venezuela y ve el veredicto, el tipo de titular decodificado desde la letra, y el cálculo completo de la suma ponderada paso a paso con el producto de cada dígito. El modo de dígito de control calcula el último dígito faltante desde la letra más ocho dígitos, y el modo masivo comprueba hasta 100 RIFs a la vez con descarga .csv. Un dígito de control válido prueba solo que el RIF está bien formado, nunca que esté registrado o activo ante el SENIAT, así que comprueba el registro ante el SENIAT. Todo corre en tu navegador, nada se sube.',
  },
};

export function veRifStats(v, lang = 'en') {
  const L = VE_RIF_LABELS[lang] || VE_RIF_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.sum, value: '184' },
      { label: L.modes, value: lang === 'es' ? 'Validar + dígito + masivo' : 'Validate + check digit + bulk' },
    ],
    note: L.note,
  };
}


const UY_RUT_LABELS = {
  en: {
    sample: 'Sample: 21-100342-001-7',
    sum: 'Weighted sum',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a Uruguay RUT and see the verdict, the prefix, serial and fixed block decoded, and the step-by-step weighted-sum working with the product of every digit. Check-digit mode computes the missing last digit from the 11-digit body (and explains when the result is 10 and no valid check digit exists), and bulk mode checks up to 100 RUTs at once with .csv download. A valid check digit proves the RUT is correctly formed only, never that it is registered or active with the DGI, so check the record in the DGI consulta. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 21-100342-001-7',
    sum: 'Suma ponderada',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un RUT de Uruguay y ve el veredicto, el prefijo, la serie y el bloque fijo decodificados, y el cálculo completo de la suma ponderada paso a paso con el producto de cada dígito. El modo de dígito de control calcula el último dígito faltante desde el cuerpo de 11 dígitos (y explica cuando el resultado es 10 y no existe un dígito de control válido), y el modo masivo comprueba hasta 100 RUTs a la vez con descarga .csv. Un dígito de control válido prueba solo que el RUT está bien formado, nunca que esté registrado o activo ante la DGI, así que comprueba el registro en la consulta de la DGI. Todo corre en tu navegador, nada se sube.',
  },
};

export function uyRutStats(v, lang = 'en') {
  const L = UY_RUT_LABELS[lang] || UY_RUT_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.sum, value: '70' },
      { label: L.modes, value: lang === 'es' ? 'Validar + dígito + masivo' : 'Validate + check digit + bulk' },
    ],
    note: L.note,
  };
}

const GT_NIT_LABELS = {
  en: {
    sample: 'Sample: 123465-K',
    sum: 'Weighted sum',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a Guatemala NIT and see the verdict and the step-by-step weighted-sum working with the product of every digit, including the letter K check character and the CF Consumidor Final special code. Check-character mode computes the missing last character from the body, and bulk mode checks up to 100 NITs at once with .csv download. A valid check character proves the NIT is correctly formed only, never that it is registered or active with the SAT, so check the record in the SAT portal consulta CUI/NIT. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 123465-K',
    sum: 'Suma ponderada',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un NIT de Guatemala y ve el veredicto y el cálculo completo de la suma ponderada paso a paso con el producto de cada dígito, incluida la letra K como carácter de control y el código especial CF de Consumidor Final. El modo de carácter de control calcula el último carácter faltante desde el cuerpo, y el modo masivo comprueba hasta 100 NITs a la vez con descarga .csv. Un carácter de control válido prueba solo que el NIT está bien formado, nunca que esté registrado o activo ante la SAT, así que comprueba el registro en la consulta CUI/NIT del portal de la SAT. Todo corre en tu navegador, nada se sube.',
  },
};

export function gtNitStats(v, lang = 'en') {
  const L = GT_NIT_LABELS[lang] || GT_NIT_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.sum, value: '78' },
      { label: L.modes, value: lang === 'es' ? 'Validar + carácter + masivo' : 'Validate + check character + bulk' },
    ],
    note: L.note,
  };
}

const DO_RNC_LABELS = {
  en: {
    sample: 'Sample: 4-01-50625-4',
    sum: 'Weighted sum',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a Dominican RNC or an 11-digit cedula and see the verdict and the step-by-step working, with the taxpayer type decode for a 9-digit RNC and the Luhn table for a cedula. Check-digit mode computes the missing last digit from the 8-digit body, and bulk mode checks up to 100 mixed numbers at once with .csv download. A passing check digit proves the number is correctly formed only, never that it is registered or active with the DGII, and known checksum exceptions mean a fail does not prove a number is fake, so check the record in the DGII Consulta RNC. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 4-01-50625-4',
    sum: 'Suma ponderada',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un RNC dominicano o una cédula de 11 dígitos y ve el veredicto y el cálculo paso a paso, con la decodificación del tipo de contribuyente para un RNC de 9 dígitos y la tabla de Luhn para una cédula. El modo de dígito verificador calcula el último dígito faltante desde el cuerpo de 8 dígitos, y el modo masivo comprueba hasta 100 números mezclados a la vez con descarga .csv. Un dígito verificador que pasa prueba solo que el número está bien formado, nunca que esté registrado o activo en la DGII, y las excepciones conocidas de suma de control hacen que un fallo tampoco pruebe que un número sea falso, así que comprueba el registro en la Consulta RNC de la DGII. Todo corre en tu navegador, nada se sube.',
  },
};

export function doRncStats(v, lang = 'en') {
  const L = DO_RNC_LABELS[lang] || DO_RNC_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.sum, value: '106' },
      { label: L.modes, value: lang === 'es' ? 'Validar + dígito + masivo' : 'Validate + check digit + bulk' },
    ],
    note: L.note,
  };
}

const NI_CEDULA_LABELS = {
  en: {
    sample: 'Sample: 001-010190-0001N',
    remainder: 'Remainder mod 23',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a Nicaragua cedula and see the verdict tier, the municipality, birth date and sequence decode, and the mod 23 working with the 13-digit number, remainder, alphabet index and expected letter. Check-letter mode computes the missing letter from the 13 digits, and bulk mode checks up to 100 numbers at once with .csv download. The letter formula is unofficial because the CSE does not publish it, so a mismatch is a strong typo warning, not proof of a fake, and a match proves correct formation only, never that the cedula exists, is active, or belongs to a person; only CSE records confirm that. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 001-010190-0001N',
    remainder: 'Residuo mod 23',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega una cédula de Nicaragua y ve el nivel de veredicto, la decodificación de municipio, fecha de nacimiento y secuencia, y el cálculo mod 23 con el número de 13 dígitos, el residuo, el índice en el alfabeto y la letra esperada. El modo de letra de control calcula la letra faltante desde los 13 dígitos, y el modo masivo comprueba hasta 100 números a la vez con descarga .csv. La fórmula de la letra no es oficial porque el CSE no la publica, así que una letra que no coincide es una fuerte advertencia de error de tipeo, no prueba de falsedad, y una coincidencia prueba solo que está bien formada, nunca que la cédula exista, esté activa, ni que pertenezca a una persona; solo los registros del CSE confirman eso. Todo corre en tu navegador, nada se sube.',
  },
};

export function niCedulaStats(v, lang = 'en') {
  const L = NI_CEDULA_LABELS[lang] || NI_CEDULA_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.remainder, value: '12' },
      { label: L.modes, value: lang === 'es' ? 'Validar + letra + masivo' : 'Validate + check letter + bulk' },
    ],
    note: L.note,
  };
}

const PA_CEDULA_LABELS = {
  en: {
    sample: 'Sample: 8-926-1601',
    prefix: 'Prefix 8 decode',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a Panama cedula and see the verdict tier with the prefix, tomo and asiento decode, including province prefixes 1 to 13, PE, N and E letter prefixes, and legacy AV/PI forms, plus bulk mode for up to 100 numbers with .csv download. Panama publishes no check digit, so this is format and structure validation only: a pass proves correct formation only, never that the cedula exists, is active, or belongs to a person; only Tribunal Electoral records confirm that. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 8-926-1601',
    prefix: 'Prefijo 8 decodificado',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega una cédula de Panamá y ve el nivel de veredicto con la decodificación de prefijo, tomo y asiento, incluidos los prefijos de provincia de 1 a 13, los prefijos PE, N y E, y las formas antiguas AV/PI, más el modo masivo de hasta 100 números con descarga .csv. Panamá no publica dígito verificador, así que esto es solo validación de formato y estructura: un aprobado prueba solo buena formación, nunca que la cédula exista, esté activa, ni que pertenezca a una persona; solo los registros del Tribunal Electoral confirman eso. Todo corre en tu navegador, nada se sube.',
  },
};

export function paCedulaStats(v, lang = 'en') {
  const L = PA_CEDULA_LABELS[lang] || PA_CEDULA_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.prefix, value: 'Panamá' },
      { label: L.modes, value: lang === 'es' ? 'Validar + masivo' : 'Validate + bulk' },
    ],
    note: L.note,
  };
}

const CR_CEDULA_LABELS = {
  en: {
    sample: 'Sample: 1-0234-0567',
    decode: 'First digit 1 decode',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a Costa Rica cedula fisica, cedula juridica, NITE or DIMEX and see the verdict tier with the type auto-detected and decoded, including province first digits 1 to 7, naturalized 8 and special registration 9, juridica classes like 101 Sociedad Anonima, NITE 120 and 130, and DIMEX, plus bulk mode for up to 100 numbers with .csv download. Costa Rica publishes no check digit for any of these numbers, so this is format and structure validation only: a pass proves correct formation only, never that the number exists, is active, or belongs to a holder; only TSE, Registro Nacional, Hacienda or DGME records confirm that. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 1-0234-0567',
    decode: 'Primer dígito 1 decodificado',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega una cédula física, cédula jurídica, NITE o DIMEX de Costa Rica y ve el nivel de veredicto con el tipo detectado y decodificado, incluidos los primeros dígitos de provincia de 1 a 7, naturalizado 8 y registro especial 9, clases jurídicas como 101 Sociedad Anónima, NITE 120 y 130, y DIMEX, más el modo masivo de hasta 100 números con descarga .csv. Costa Rica no publica dígito verificador para ninguno de estos números, así que esto es solo validación de formato y estructura: un aprobado prueba solo buena formación, nunca que el número exista, esté activo, ni que pertenezca a un titular; solo los registros del TSE, el Registro Nacional, Hacienda o la DGME confirman eso. Todo corre en tu navegador, nada se sube.',
  },
};

export function crCedulaStats(v, lang = 'en') {
  const L = CR_CEDULA_LABELS[lang] || CR_CEDULA_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.decode, value: 'San José' },
      { label: L.modes, value: lang === 'es' ? 'Validar + masivo' : 'Validate + bulk' },
    ],
    note: L.note,
  };
}

const SV_DUI_LABELS = {
  en: {
    sample: 'Sample: 01234567-8',
    decode: 'Weighted sum 112, check digit',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste an El Salvador DUI (9 digits, for example 01234567-8), an 8-digit DUI base to complete with a warning, or a 14-digit NIT (for example 0614-010190-101-1) and see the verdict with the type auto-detected, the weighted sum and the expected check digit, plus bulk mode for up to 100 numbers with .csv download. The DUI check digit algorithm is community-documented and verified against known-valid DUIs, not reproduced from an official government specification, and the DGII does not publish the 14-digit NIT check digit calculation, so that check is format only. A pass never proves that a number exists, is active, or belongs to a holder; only RNPN records (DUI) or Ministerio de Hacienda / DGII records (NIT) confirm that. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 01234567-8',
    decode: 'Suma ponderada 112, dígito verificador',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un DUI de El Salvador (9 dígitos, por ejemplo 01234567-8), una base de DUI de 8 dígitos para completar con una advertencia, o un NIT de 14 dígitos (por ejemplo 0614-010190-101-1) y ve el veredicto con el tipo detectado automáticamente, la suma ponderada y el dígito verificador esperado, más el modo masivo de hasta 100 números con descarga .csv. El algoritmo del dígito verificador del DUI está documentado por la comunidad y verificado contra DUI válidos conocidos, no reproducido de una especificación oficial del gobierno, y la DGII no publica el cálculo del dígito verificador del NIT de 14 dígitos, así que esa comprobación es solo de formato. Un aprobado nunca prueba que un número exista, esté activo, ni que pertenezca a un titular; solo los registros del RNPN (DUI) o del Ministerio de Hacienda / DGII (NIT) confirman eso. Todo corre en tu navegador, nada se sube.',
  },
};

export function svDuiStats(v, lang = 'en') {
  const L = SV_DUI_LABELS[lang] || SV_DUI_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.decode, value: '8' },
      { label: L.modes, value: lang === 'es' ? 'Validar + masivo' : 'Validate + bulk' },
    ],
    note: L.note,
  };
}

const HN_DNI_LABELS = {
  en: {
    sample: 'Sample: 0801-1990-12345',
    decode: 'Department 08',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a Honduras DNI (13 digits grouped 4-4-5, for example 0801-1990-12345) or a 14-digit RTN (for example 0801-1990-123456) and see the verdict with the type auto-detected, the department, municipality, year of inscription and correlative decoded, special codes 0890 and 0880 handled, plus bulk mode for up to 100 numbers with .csv download. There is no public check digit for the DNI, so this is format and structure only: a pass means correctly formed, never that the document exists or is registered. Only RNP records confirm a DNI, and the SAR official verification is the real check for an RTN. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 0801-1990-12345',
    decode: 'Departamento 08',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un DNI de Honduras (13 dígitos agrupados 4-4-5, por ejemplo 0801-1990-12345) o un RTN de 14 dígitos (por ejemplo 0801-1990-123456) y ve el veredicto con el tipo detectado automáticamente, el departamento, el municipio, el año de inscripción y el correlativo decodificados, los códigos especiales 0890 y 0880 manejados, más el modo masivo de hasta 100 números con descarga .csv. No existe un dígito verificador público para el DNI, así que esto es solo formato y estructura: un aprobado significa bien formado, nunca que el documento exista o esté registrado. Solo los registros del RNP confirman un DNI, y la verificación oficial del SAR es la comprobación real para un RTN. Todo corre en tu navegador, nada se sube.',
  },
};

export function hnDniStats(v, lang = 'en') {
  const L = HN_DNI_LABELS[lang] || HN_DNI_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.decode, value: 'Francisco Morazán' },
      { label: L.modes, value: lang === 'es' ? 'Validar + masivo' : 'Validate + bulk' },
    ],
    note: L.note,
  };
}

const CU_CARNET_LABELS = {
  en: {
    sample: 'Sample: 86120501247',
    decode: 'Born 1986-12-05',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste an 11-digit Cuba carnet number, for example 86120501247, and see the verdict with the birth date, century, sequential and sex decoded, century digit 5 flagged where sources disagree, plus bulk mode for up to 100 numbers with .csv download. The control digit algorithm is not public, so this is format and structure only: a pass means correctly formed, never that the document exists or is registered. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 86120501247',
    decode: 'Nacido 1986-12-05',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un número de carné de Cuba de 11 dígitos, por ejemplo 86120501247, y ve el veredicto con la fecha de nacimiento, el siglo, el secuencial y el sexo decodificados, el dígito de siglo 5 marcado donde las fuentes discrepan, más el modo masivo de hasta 100 números con descarga .csv. El algoritmo del dígito de control no es público, así que esto es solo formato y estructura: un aprobado significa bien formado, nunca que el documento exista o esté registrado. Todo corre en tu navegador, nada se sube.',
  },
};

export function cuCarnetStats(v, lang = 'en') {
  const L = CU_CARNET_LABELS[lang] || CU_CARNET_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.decode, value: lang === 'es' ? 'Masculino' : 'Male' },
      { label: L.modes, value: lang === 'es' ? 'Validar + masivo' : 'Validate + bulk' },
    ],
    note: L.note,
  };
}

const BO_CI_LABELS = {
  en: {
    sample: 'Sample: 8472910-1B SC',
    decode: 'Root 8472910, complemento 1B',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a Bolivia CI number, for example 2601642-1K or 8472910-1B SC, and see the verdict with the root number, complemento and department extension decoded, unusual root lengths flagged, plus bulk mode for up to 100 numbers with .csv download. There is no public check digit, so this is format and structure only: a pass means correctly formed, never that the document exists or belongs to someone. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 8472910-1B SC',
    decode: 'Raíz 8472910, complemento 1B',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un número de CI de Bolivia, por ejemplo 2601642-1K o 8472910-1B SC, y ve el veredicto con el número raíz, el complemento y la extensión de departamento decodificados, las longitudes de raíz inusuales marcadas, más el modo masivo de hasta 100 números con descarga .csv. No hay dígito verificador público, así que esto es solo formato y estructura: un aprobado significa bien formado, nunca que el documento exista ni que pertenezca a alguien. Todo corre en tu navegador, nada se sube.',
  },
};

export function boCiStats(v, lang = 'en') {
  const L = BO_CI_LABELS[lang] || BO_CI_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.decode, value: 'Santa Cruz (SC)' },
      { label: L.modes, value: lang === 'es' ? 'Validar + masivo' : 'Validate + bulk' },
    ],
    note: L.note,
  };
}

const GH_GHANA_LABELS = {
  en: {
    sample: 'Sample: GHA-123456789-1',
    decode: 'GHA citizen, 9 digits, check 1',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a Ghana Card PIN, for example GHA-123456789-1, or a GRA TIN such as C0001234560, and see the verdict with the country code or TIN prefix, digit block, check character and holder type decoded, old P-numbers and unknown prefixes flagged, plus bulk mode for up to 100 numbers with .csv download. The check character algorithm is not published by the GRA or the NIA, so this is format and structure only: a pass means correctly formed, never that the number was issued, is active, or is registered to anyone. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: GHA-123456789-1',
    decode: 'GHA ciudadano, 9 dígitos, control 1',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un PIN de Ghana Card, por ejemplo GHA-123456789-1, o un TIN de la GRA como C0001234560, y ve el veredicto con el código de país o prefijo TIN, el bloque de dígitos, el carácter de control y el tipo de titular decodificados, los números P antiguos y prefijos desconocidos marcados, más el modo masivo de hasta 100 números con descarga .csv. El algoritmo del carácter de control no lo publican ni la GRA ni la NIA, así que esto es solo formato y estructura: un aprobado significa bien formado, nunca que el número haya sido emitido, esté activo o esté registrado a nombre de alguien. Todo corre en tu navegador, nada se sube.',
  },
};

export function ghGhanaStats(v, lang = 'en') {
  const L = GH_GHANA_LABELS[lang] || GH_GHANA_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.decode, value: lang === 'es' ? 'PIN = TIN personal' : 'PIN = individual TIN' },
      { label: L.modes, value: lang === 'es' ? 'Validar + masivo' : 'Validate + bulk' },
    ],
    note: L.note,
  };
}

const KE_KRA_LABELS = {
  en: {
    sample: 'Sample: A123456789Z',
    decode: 'A individual, 9 digits, final Z',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a Kenya KRA PIN, for example the illustrative A123456789Z or P123456789Z, and see the verdict with the A or P holder letter, 9-digit block and final letter decoded, wrong first letters, wrong lengths and a digit at the end flagged, plus bulk mode for up to 100 numbers with .csv download. KRA publishes no check-character algorithm for the final letter, so this is format and structure only: a pass means correctly formed, never that KRA issued the number, that it is active, or that it belongs to the presenter. The official check is the KRA iTax PIN Checker at itax.kra.go.ke. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: A123456789Z',
    decode: 'A persona, 9 dígitos, Z final',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un PIN KRA de Kenia, por ejemplo el ilustrativo A123456789Z o P123456789Z, y ve el veredicto con la letra A o P del titular, el bloque de 9 dígitos y la letra final decodificados, primeras letras incorrectas, longitudes incorrectas y un dígito al final marcados, más el modo masivo de hasta 100 números con descarga .csv. La KRA no publica ningún algoritmo de carácter de control para la letra final, así que esto es solo formato y estructura: un aprobado significa bien formado, nunca que la KRA haya emitido el número, que esté activo o que pertenezca a quien lo presenta. La comprobación oficial es el PIN Checker de KRA iTax en itax.kra.go.ke. Todo corre en tu navegador, nada se sube.',
  },
};

export function keKraStats(v, lang = 'en') {
  const L = KE_KRA_LABELS[lang] || KE_KRA_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.decode, value: lang === 'es' ? 'PIN = TIN de Kenia' : 'PIN = Kenya TIN' },
      { label: L.modes, value: lang === 'es' ? 'Validar + masivo' : 'Validate + bulk' },
    ],
    note: L.note,
  };
}


const ZA_SARS_LABELS = {
  en: {
    sample: 'Sample: 0001339050',
    decode: 'Income tax, check digit 0',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a South Africa SARS tax number, for example the SARS documentation example 0001339050, VAT 4123456784 or SDL L230767891, and see the verdict with the type decoded from the first character (income tax, VAT, PAYE, SDL or UIF), the taxpayer kind and the expected versus actual modulus-10 check digit, plus bulk mode for up to 100 numbers with .csv download. Passing the check digit proves the number is well formed and typo-free, never that SARS issued it, that it is active, or that it belongs to the presenter. SARS does not disclose tax numbers to third parties; compliance status is a TCS PIN on eFiling and VAT vendors are checked with the SARS VAT Vendor Search. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 0001339050',
    decode: 'Renta, dígito de control 0',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un número tributario SARS de Sudáfrica, por ejemplo el ejemplo de la documentación de SARS 0001339050, VAT 4123456784 o SDL L230767891, y ve el veredicto con el tipo decodificado desde el primer carácter (renta, VAT, PAYE, SDL o UIF), la clase de contribuyente y el dígito de control módulo 10 esperado frente al real, más el modo masivo de hasta 100 números con descarga .csv. Pasar el dígito de control prueba que el número está bien formado y sin errores de tecleo, nunca que SARS lo haya emitido, que esté activo o que pertenezca a quien lo presenta. SARS no revela números tributarios a terceros; el cumplimiento es un PIN TCS en eFiling y los proveedores VAT se comprueban con la búsqueda VAT de SARS. Todo corre en tu navegador, nada se sube.',
  },
};

export function zaSarsStats(v, lang = 'en') {
  const L = ZA_SARS_LABELS[lang] || ZA_SARS_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.decode, value: lang === 'es' ? 'TIN de Sudáfrica' : 'South Africa TIN' },
      { label: L.modes, value: lang === 'es' ? 'Validar + masivo' : 'Validate + bulk' },
    ],
    note: L.note,
  };
}


const NG_TIN_LABELS = {
  en: {
    sample: 'Sample: 1122334455667',
    decode: '13 digits, illustrative',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a Nigeria Tax ID, for example the illustrative made-up 1122334455667, an 11-digit NIN-shaped number, a 10-digit legacy TIN or a CAC number such as RC1234567, and see the verdict with the shape decoded, plus bulk mode for up to 100 numbers with .csv download. The current Tax ID is exactly 13 digits, the single format from 1 January 2026, and no check digit has been published for it, so a pass proves shape only, never that it was issued, that it is active, or that it belongs to the presenter. Official retrieval and verification happen only at taxid.nrs.gov.ng. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 1122334455667',
    decode: '13 dígitos, ilustrativo',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un Tax ID de Nigeria, por ejemplo el ilustrativo inventado 1122334455667, un número con forma de NIN de 11 dígitos, un TIN anterior de 10 dígitos o un número CAC como RC1234567, y ve el veredicto con la forma decodificada, más el modo masivo de hasta 100 números con descarga .csv. El Tax ID actual tiene exactamente 13 dígitos, el formato único desde el 1 de enero de 2026, y no se ha publicado dígito de control para él, así que un aprobado prueba solo la forma, nunca que haya sido emitido, que esté activo o que pertenezca a quien lo presenta. La obtención y verificación oficiales ocurren solo en taxid.nrs.gov.ng. Todo corre en tu navegador, nada se sube.',
  },
};

export function ngTinStats(v, lang = 'en') {
  const L = NG_TIN_LABELS[lang] || NG_TIN_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.decode, value: lang === 'es' ? 'Tax ID de Nigeria' : 'Nigeria Tax ID' },
      { label: L.modes, value: lang === 'es' ? 'Validar + masivo' : 'Validate + bulk' },
    ],
    note: L.note,
  };
}

const ZW_TIN_LABELS = {
  en: {
    sample: 'Sample: 1012345678',
    decode: '10 digits, first digit 1, illustrative',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a Zimbabwe ZIMRA TIN, for example the illustrative made-up 1012345678 for an individual or 2012345678 for an organisation, an old 9-digit BP number such as 200123456 or its leading-0 claim form 0200123456, and see the verdict with the shape decoded, plus bulk mode for up to 100 numbers with .csv download. The TIN is exactly 10 digits, issued via the TaRMS Self-Service Portal since 12 October 2023, and no check digit has been published for it, so a pass proves shape only, never that it was issued, that it is registered or active, or that it belongs to the presenter. Official verification happens only on mytaxselfservice.zimra.co.zw. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 1012345678',
    decode: '10 dígitos, primer dígito 1, ilustrativo',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un TIN de ZIMRA de Zimbabue, por ejemplo el ilustrativo inventado 1012345678 para una persona o 2012345678 para una organización, un antiguo número BP de 9 dígitos como 200123456 o su forma de reclamo con 0 inicial 0200123456, y ve el veredicto con la forma decodificada, más el modo masivo de hasta 100 números con descarga .csv. El TIN tiene exactamente 10 dígitos, emitido por el portal de autoservicio TaRMS desde el 12 de octubre de 2023, y no se ha publicado dígito de control para él, así que un aprobado prueba solo la forma, nunca que haya sido emitido, que esté registrado o activo, o que pertenezca a quien lo presenta. La verificación oficial ocurre solo en mytaxselfservice.zimra.co.zw. Todo corre en tu navegador, nada se sube.',
  },
};

export function zwTinStats(v, lang = 'en') {
  const L = ZW_TIN_LABELS[lang] || ZW_TIN_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.decode, value: lang === 'es' ? 'TIN de ZIMRA, persona' : 'ZIMRA TIN, individual' },
      { label: L.modes, value: lang === 'es' ? 'Validar + masivo' : 'Validate + bulk' },
    ],
    note: L.note,
  };
}

const RW_TIN_LABELS = {
  en: {
    sample: 'Sample: 100123456',
    decode: '9 digits starting with 10, illustrative',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a Rwanda RRA TIN, for example the illustrative made-up 100123456, the RRA EBM guide example 100005050, or a TIN with its EBM branch code such as 100123456-00, and see the verdict with the shape decoded, plus bulk mode for up to 100 numbers with .csv download. The TIN is exactly 9 digits, and no check digit has been published for it, so a pass proves shape only, never that it was issued, that it is registered or active, or that it belongs to the presenter. There is no public search by TIN; official services are only at etax.rra.gov.rw and rra.gov.rw. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 100123456',
    decode: '9 dígitos que empiezan con 10, ilustrativo',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un TIN de la RRA de Ruanda, por ejemplo el ilustrativo inventado 100123456, el ejemplo de la guía EBM de la RRA 100005050, o un TIN con su código de sucursal EBM como 100123456-00, y ve el veredicto con la forma decodificada, más el modo masivo de hasta 100 números con descarga .csv. El TIN tiene exactamente 9 dígitos, y no se ha publicado dígito de control para él, así que un aprobado prueba solo la forma, nunca que haya sido emitido, que esté registrado o activo, o que pertenezca a quien lo presenta. No hay búsqueda pública por TIN; los servicios oficiales están solo en etax.rra.gov.rw y rra.gov.rw. Todo corre en tu navegador, nada se sube.',
  },
};

export function rwTinStats(v, lang = 'en') {
  const L = RW_TIN_LABELS[lang] || RW_TIN_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.decode, value: lang === 'es' ? 'TIN de la RRA (9 dígitos)' : 'RRA TIN (9 digits)' },
      { label: L.modes, value: lang === 'es' ? 'Validar + masivo' : 'Validate + bulk' },
    ],
    note: L.note,
  };
}

const BW_TIN_LABELS = {
  en: {
    sample: 'Sample: I123425678',
    decode: 'I + 9-digit Omang number, illustrative',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a Botswana BURS TIN, for example the illustrative citizen I123425678, the BURS-style non-citizen I00012345678, a company BW00045678910, or a payment reference such as BW00045678910-01-VAT, and see the verdict with the taxpayer type decoded, plus bulk mode for up to 100 numbers with .csv download. One TIN covers all tax types since Lekgetho Live (1 April 2020), and no check digit has been published by BURS or CIPA, so a pass proves shape only, never that it was issued, that it is registered or active, or that it belongs to the presenter. BURS publishes no public TIN lookup; official services are at eservices.burs.org.bw. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: I123425678',
    decode: 'I + número Omang de 9 dígitos, ilustrativo',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un TIN de BURS de Botsuana, por ejemplo el ilustrativo de ciudadano I123425678, el estilo BURS de no ciudadano I00012345678, una empresa BW00045678910, o una referencia de pago como BW00045678910-01-VAT, y ve el veredicto con el tipo de contribuyente decodificado, más el modo masivo de hasta 100 números con descarga .csv. Un TIN cubre todos los tipos de impuesto desde Lekgetho Live (1 de abril de 2020), y BURS ni CIPA han publicado dígito de control, así que un aprobado prueba solo la forma, nunca que haya sido emitido, que esté registrado o activo, o que pertenezca a quien lo presenta. BURS no publica búsqueda pública de TIN; los servicios oficiales están en eservices.burs.org.bw. Todo corre en tu navegador, nada se sube.',
  },
};

export function bwTinStats(v, lang = 'en') {
  const L = BW_TIN_LABELS[lang] || BW_TIN_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.decode, value: lang === 'es' ? 'TIN de BURS (ciudadano)' : 'BURS TIN (citizen)' },
      { label: L.modes, value: lang === 'es' ? 'Validar + masivo' : 'Validate + bulk' },
    ],
    note: L.note,
  };
}

const MZ_NUIT_LABELS = {
  en: {
    sample: 'Sample: 135792462',
    decode: 'Type 1 individual, illustrative',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a Mozambique NUIT, for example the illustrative individual 135792462 or the collective entity 424681350, and see the verdict with the taxpayer-type digit decoded and the check digit verified, plus bulk mode for up to 100 numbers with .csv download. The NUIT is 9 digits issued by the Autoridade Tributaria (AT); the AT does not publish the check-digit algorithm, so the reverse-engineered rule here is a consistency check and the AT record is authoritative. A pass never proves the number was issued, is registered or active, or belongs to the presenter. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 135792462',
    decode: 'Tipo 1 individual, ilustrativo',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un NUIT de Mozambique, por ejemplo el ilustrativo individual 135792462 o la entidad colectiva 424681350, y ve el veredicto con el dígito de tipo de contribuyente decodificado y el dígito de control verificado, más el modo masivo de hasta 100 números con descarga .csv. El NUIT tiene 9 dígitos y lo emite la Autoridade Tributária (AT); la AT no publica el algoritmo del dígito de control, así que la regla deducida por ingeniería inversa aquí es una comprobación de consistencia y el registro de la AT es la autoridad. Un aprobado nunca prueba que el número haya sido emitido, esté registrado o activo, o pertenezca a quien lo presenta. Todo corre en tu navegador, nada se sube.',
  },
};

export function mzNuitStats(v, lang = 'en') {
  const L = MZ_NUIT_LABELS[lang] || MZ_NUIT_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.decode, value: lang === 'es' ? 'NUIT de la AT (individual)' : 'AT NUIT (individual)' },
      { label: L.modes, value: lang === 'es' ? 'Validar + masivo' : 'Validate + bulk' },
    ],
    note: L.note,
  };
}

const MU_TAN_LABELS = {
  en: {
    sample: 'Sample: 13579246',
    decode: 'First digit 1 individual, illustrative',
    modes: 'Modes',
    note: 'Preview only - use the interactive tool above: paste a Mauritius TAN, for example the illustrative individual 13579246 or the entity 24681357, and see the verdict with the holder class decoded from the first digit (individuals 1, 5, 7 or 8; entities 2 or 3), plus bulk mode for up to 100 numbers with .csv download. The TAN is 8 numerals issued by the Mauritius Revenue Authority (MRA); no check digit is published, so this is a format-only check and the MRA record is authoritative. A pass never proves the number was issued, is registered, or belongs to the presenter, and the MRA offers no public online TAN verification tool. Everything runs in your browser, nothing is uploaded.',
  },
  es: {
    sample: 'Ejemplo: 13579246',
    decode: 'Primer dígito 1 individual, ilustrativo',
    modes: 'Modos',
    note: 'Solo vista previa - usa la herramienta interactiva: pega un TAN de Mauricio, por ejemplo el ilustrativo individual 13579246 o la entidad 24681357, y ve el veredicto con la clase del titular decodificada del primer dígito (personas individuales 1, 5, 7 u 8; entidades 2 o 3), más el modo masivo de hasta 100 números con descarga .csv. El TAN tiene 8 dígitos y lo emite la Mauritius Revenue Authority (MRA); no hay dígito de control publicado, así que esta es una comprobación solo de formato y el registro de la MRA es la autoridad. Un aprobado nunca prueba que el número haya sido emitido, esté registrado, o pertenezca a quien lo presenta, y la MRA no ofrece una herramienta pública en línea de verificación del TAN. Todo corre en tu navegador, nada se sube.',
  },
};

export function muTanStats(v, lang = 'en') {
  const L = MU_TAN_LABELS[lang] || MU_TAN_LABELS.en;
  return {
    outputs: [
      { label: L.sample, value: 'Valid', highlight: true },
      { label: L.decode, value: lang === 'es' ? 'TAN de la MRA (individual)' : 'MRA TAN (individual)' },
      { label: L.modes, value: lang === 'es' ? 'Validar + masivo' : 'Validate + bulk' },
    ],
    note: L.note,
  };
}

const HTML_ENTITIES_LABELS = {
  en: {
    levels: 'Encode levels',
    entities: 'Named entities',
    decode: 'Decode formats',
    note: 'Preview only - use the interactive converter above: encode and decode live with 4 levels (minimal, named, numeric, all non-ASCII), a clickable entity reference table, copy and download, and warnings for unknown or invalid entities.',
  },
  es: {
    levels: 'Niveles de codificación',
    entities: 'Entidades con nombre',
    decode: 'Formatos de decodificación',
    note: 'Solo vista previa - usa el conversor interactivo: codifica y decodifica en vivo con 4 niveles (mínimo, con nombre, numérico, todo no ASCII), una tabla de referencia de entidades en la que se puede hacer clic, copiar y descargar, y avisos para entidades desconocidas o inválidas.',
  },
};

export function htmlEntitiesStats(v, lang = 'en') {
  const L = HTML_ENTITIES_LABELS[lang] || HTML_ENTITIES_LABELS.en;
  return {
    outputs: [
      { label: L.levels, value: '4', highlight: true },
      { label: L.entities, value: '200+' },
      { label: L.decode, value: lang === 'es' ? 'Con nombre + decimal + hex' : 'Named + decimal + hex' },
    ],
    note: L.note,
  };
}

const BASE64_LABELS = {
  en: {
    variants: 'Base64 variants',
    file: 'File encode',
    detect: 'Auto-detect hint',
    note: 'Preview only - use the interactive converter above: UTF-8-safe encode and decode, URL-safe variant, padding control, file-to-Base64 and data-URI decode.',
  },
  es: {
    variants: 'Variantes Base64',
    file: 'Codificar archivo',
    detect: 'Sugerencia automática',
    note: 'Solo vista previa - usa el conversor interactivo: codificar y decodificar seguro con UTF-8, variante segura para URL, control de relleno, archivo a Base64 y decodificar URI de datos.',
  },
};

export function base64Stats(v, lang = 'en') {
  const L = BASE64_LABELS[lang] || BASE64_LABELS.en;
  return {
    outputs: [
      { label: L.variants, value: '2', highlight: true },
      { label: L.file, value: lang === 'es' ? 'Sí' : 'Yes' },
      { label: L.detect, value: lang === 'es' ? 'Sí' : 'Yes' },
    ],
    note: L.note,
  };
}

const URL_LABELS = {
  en: {
    scopes: 'Encoding scopes',
    builder: 'Query builder',
    detect: 'Double-encode detection',
    note: 'Preview only - use the interactive converter above: encodeURIComponent vs encodeURI scopes, %20 vs + spaces, double-encoding detection, URL parts breakdown and query-string builder.',
  },
  es: {
    scopes: 'Ámbitos de codificación',
    builder: 'Constructor de consultas',
    detect: 'Detección de doble codificación',
    note: 'Solo vista previa - usa el conversor interactivo: ámbitos encodeURIComponent vs encodeURI, espacios %20 vs +, detección de doble codificación, desglose de partes de la URL y constructor de cadenas de consulta.',
  },
};

export function urlStats(v, lang = 'en') {
  const L = URL_LABELS[lang] || URL_LABELS.en;
  return {
    outputs: [
      { label: L.scopes, value: '2', highlight: true },
      { label: L.builder, value: lang === 'es' ? 'Sí' : 'Yes' },
      { label: L.detect, value: lang === 'es' ? 'Sí' : 'Yes' },
    ],
    note: L.note,
  };
}


const DIFF_LABELS = {
  en: {
    modes: 'Comparison modes',
    pair: 'Word-level highlights',
    patch: 'Patch download',
    note: 'Preview only - use the interactive checker above: paste an original and a revised text to see added and removed lines, word-level highlights inside changed lines, ignore-whitespace and ignore-case options, and a downloadable unified diff.',
  },
  es: {
    modes: 'Modos de comparación',
    pair: 'Resaltado por palabras',
    patch: 'Descarga de parche',
    note: 'Solo vista previa - usa el comparador interactivo: pega un texto original y uno revisado para ver líneas añadidas y eliminadas, resaltado por palabras dentro de líneas cambiadas, opciones de ignorar espacios y mayúsculas, y un diff unificado descargable.',
  },
};

export function diffStats(v, lang = 'en') {
  const L = DIFF_LABELS[lang] || DIFF_LABELS.en;
  return {
    outputs: [
      { label: L.modes, value: '2', highlight: true },
      { label: L.pair, value: lang === 'es' ? 'Sí' : 'Yes' },
      { label: L.patch, value: lang === 'es' ? 'Sí' : 'Yes' },
    ],
    note: L.note,
  };
}

const JSONCSV_LABELS = {
  en: {
    directions: 'Conversion directions',
    delimiters: 'Delimiters supported',
    excel: 'Excel-safe download',
    note: 'Preview only - use the interactive converter above: paste JSON to get a spreadsheet-ready CSV with flattened columns and RFC 4180 escaping, or paste CSV to get JSON back, with delimiter auto-detect and type inference.',
  },
  es: {
    directions: 'Direcciones de conversión',
    delimiters: 'Delimitadores compatibles',
    excel: 'Descarga segura para Excel',
    note: 'Solo vista previa - usa el convertidor interactivo: pega JSON para obtener un CSV listo para hojas de cálculo con columnas aplanadas y escape RFC 4180, o pega CSV para obtener JSON, con detección automática de delimitador e inferencia de tipos.',
  },
};

export function jsonCsvStats(v, lang = 'en') {
  const L = JSONCSV_LABELS[lang] || JSONCSV_LABELS.en;
  return {
    outputs: [
      { label: L.directions, value: '2', highlight: true },
      { label: L.delimiters, value: '4' },
      { label: L.excel, value: lang === 'es' ? 'Sí' : 'Yes' },
    ],
    note: L.note,
  };
}

const TIMESTAMP_LABELS = {
  en: {
    directions: 'Conversion directions',
    units: 'Timestamp units detected',
    timezones: 'Timezones supported',
    note: 'Preview only - use the interactive converter above: paste a Unix timestamp to get its UTC, ISO 8601, local and chosen-timezone dates plus relative time, or enter a date to get its Unix seconds and milliseconds, with batch conversion for whole lists.',
  },
  es: {
    directions: 'Direcciones de conversión',
    units: 'Unidades de timestamp detectadas',
    timezones: 'Zonas horarias compatibles',
    note: 'Solo vista previa - usa el convertidor interactivo: pega un timestamp Unix para obtener su fecha en UTC, ISO 8601, hora local y zona horaria elegida más el tiempo relativo, o ingresa una fecha para obtener sus segundos y milisegundos Unix, con conversión por lotes para listas completas.',
  },
};

export function timestampStats(v, lang = 'en') {
  const L = TIMESTAMP_LABELS[lang] || TIMESTAMP_LABELS.en;
  return {
    outputs: [
      { label: L.directions, value: '2', highlight: true },
      { label: L.units, value: '4' },
      { label: L.timezones, value: '13' },
    ],
    note: L.note,
  };
}

const JWT_LABELS = {
  en: {
    segments: 'Token segments',
    claims: 'Standard time claims',
    signature: 'Signature handling',
    note: 'Preview only - use the interactive decoder: paste a token to read its header and payload, see every claim with human-readable expiry and issue dates, and catch alg none and expired-token risks. Decoding runs locally in your browser.',
  },
  es: {
    segments: 'Segmentos del token',
    claims: 'Claims de tiempo estándar',
    signature: 'Manejo de la firma',
    note: 'Solo vista previa - usa el decodificador interactivo: pega un token para leer su header y payload, ver cada claim con fechas legibles de expiración y emisión, y detectar riesgos de alg none y tokens expirados. La decodificación corre localmente en tu navegador.',
  },
};

export function jwtStats(v, lang = 'en') {
  const L = JWT_LABELS[lang] || JWT_LABELS.en;
  return {
    outputs: [
      { label: L.segments, value: '3', highlight: true },
      { label: L.claims, value: '3 (exp, iat, nbf)' },
      { label: L.signature, value: lang === 'es' ? 'Solo lectura' : 'Display only' },
    ],
    note: L.note,
  };
}

export function barcodeStats(v, lang = 'en') {
  const L = BARCODE_LABELS[lang] || BARCODE_LABELS.en;
  return {
    outputs: [
      { label: L.formats, value: '6', highlight: true },
      { label: L.downloads, value: '2' },
      { label: L.sheet, value: lang === 'es' ? 'Sí' : 'Yes' },
    ],
    note: L.note,
  };
}

const MARKDOWN_LABELS = {
  en: {
    syntax: 'Syntax supported',
    views: 'Output views',
    safety: 'Output safety',
    note: 'Preview only - use the interactive converter: paste Markdown to get clean, sanitized HTML with a live rendered preview, GFM tables, task lists and code blocks, plus copy and standalone .html download. Conversion runs locally in your browser.',
  },
  es: {
    syntax: 'Sintaxis soportada',
    views: 'Vistas de salida',
    safety: 'Seguridad de la salida',
    note: 'Solo vista previa - usa el convertidor interactivo: pega Markdown para obtener HTML limpio y sanitizado con vista previa en vivo, tablas GFM, listas de tareas y bloques de código, más copia y descarga .html independiente. La conversión corre localmente en tu navegador.',
  },
};

export function markdownStats(v, lang = 'en') {
  const L = MARKDOWN_LABELS[lang] || MARKDOWN_LABELS.en;
  return {
    outputs: [
      { label: L.syntax, value: 'GFM', highlight: true },
      { label: L.views, value: '2 (preview + HTML)' },
      { label: L.safety, value: lang === 'es' ? 'Sanitizado' : 'Sanitized' },
    ],
    note: L.note,
  };
}

const REGEX_LABELS = {
  en: {
    engine: 'Regex engine',
    flags: 'Flag toggles',
    privacy: 'Privacy',
    note: 'Preview only - use the interactive tester: type a pattern, toggle the g/i/m/s/u/y flags, paste test text and see every match highlighted with its capture groups, plus a find-and-replace preview and a copyable JavaScript snippet. Matching runs locally in your browser with the JavaScript RegExp engine.',
  },
  es: {
    engine: 'Motor de regex',
    flags: 'Banderas',
    privacy: 'Privacidad',
    note: 'Solo vista previa - usa el probador interactivo: escribe un patrón, activa las banderas g/i/m/s/u/y, pega un texto de prueba y ve cada coincidencia resaltada con sus grupos de captura, más una vista previa de buscar y reemplazar y un fragmento JavaScript copiable. La comparación corre localmente en tu navegador con el motor RegExp de JavaScript.',
  },
};

const CRON_LABELS = {
  en: {
    fields: 'Fields',
    format: 'Format',
    privacy: 'Privacy',
    note: 'Preview only - use the interactive builder: pick a mode per field or paste a 5-field expression, read the plain-English description, check the next 5 run times, and copy a ready-to-paste crontab line. Everything runs locally in your browser.',
  },
  es: {
    fields: 'Campos',
    format: 'Formato',
    privacy: 'Privacidad',
    note: 'Solo vista previa - usa el constructor interactivo: elige un modo por campo o pega una expresion de 5 campos, lee la descripcion en lenguaje claro, revisa las proximas 5 ejecuciones y copia una linea de crontab lista para pegar. Todo corre localmente en tu navegador.',
  },
};

export function cronStats(v, lang = 'en') {
  const L = CRON_LABELS[lang] || CRON_LABELS.en;
  return {
    outputs: [
      { label: L.fields, value: '5 (minute hour dom month dow)', highlight: true },
      { label: L.format, value: 'Standard crontab' },
      { label: L.privacy, value: lang === 'es' ? 'Local' : 'Local only' },
    ],
    note: L.note,
  };
}

export function regexStats(v, lang = 'en') {
  const L = REGEX_LABELS[lang] || REGEX_LABELS.en;
  return {
    outputs: [
      { label: L.engine, value: 'JavaScript RegExp', highlight: true },
      { label: L.flags, value: '6 (g/i/m/s/u/y)' },
      { label: L.privacy, value: lang === 'es' ? 'Local' : 'Local only' },
    ],
    note: L.note,
  };
}
