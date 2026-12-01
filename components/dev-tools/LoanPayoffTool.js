'use client';
/* Loan Payoff Date Calculator: when will a fixed-APR loan end, and
   what is an extra payment worth? Mode 1 starts from the balance,
   APR and monthly payment and simulates month by month to the payoff
   date, total interest and a year-by-year schedule. Mode 2 starts
   from a target payoff time and finds the level monthly payment that
   clears the balance by then. Figures are planning estimates: the
   math is interest = balance x APR / 12 each month, payment first
   to interest and the rest to principal, and real lenders differ by
   a few cents in rounding and daily-interest methods. 100% in your
   browser, nothing is uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  payoffPlan,
  paymentForTarget,
  compareWithExtra,
  payoffMonthLabel,
  yearsMonthsLabel,
  MONTH_NAMES_EN,
  MONTH_NAMES_ES,
  SAMPLE,
  SAMPLE_EXTRA,
  SAMPLE_TARGET,
} from '@/lib/loan-payoff-utils';

const ERRORS = {
  en: {
    'payment-too-low': 'That payment never clears the loan: it does not cover one month of interest, so the balance grows instead of shrinking. Raise the monthly payment above the first month of interest shown below.',
    'bad-balance': 'Enter a balance above $0.',
    'bad-apr': 'Enter an APR between 0 and 100.',
    'bad-payment': 'Enter a monthly payment above $0.',
    'bad-lump': 'The one-off payment must be less than the balance.',
    'bad-date': 'Pick a valid start month and year.',
    'too-long': 'This loan would take more than 100 years to clear at that payment.',
  },
  es: {
    'payment-too-low': 'Ese pago nunca liquida el préstamo: no cubre un mes de intereses, así que el saldo crece en vez de bajar. Sube el pago mensual por encima del interés del primer mes que se muestra abajo.',
    'bad-balance': 'Escribe un saldo mayor que $0.',
    'bad-apr': 'Escribe una APR entre 0 y 100.',
    'bad-payment': 'Escribe un pago mensual mayor que $0.',
    'bad-lump': 'El pago único debe ser menor que el saldo.',
    'bad-date': 'Elige un mes y un año de inicio válidos.',
    'too-long': 'Este préstamo tardaría más de 100 años en liquidarse con ese pago.',
  },
};

const STR = {
  en: {
    modeTitle: 'When will my loan be paid off?',
    modeDate: 'Payoff date from my payment',
    modePayment: 'Payment needed by a date',
    balance: 'Loan balance ($)',
    apr: 'APR (% per year)',
    payment: 'Monthly payment ($)',
    extra: 'Extra each month ($, optional)',
    lump: 'One-off payment now ($, optional)',
    startMonth: 'First payment month',
    startYear: 'First payment year',
    targetMonths: 'Pay off in (months)',
    sample: 'Sample: $10,000 at 9%, $250 a month',
    sampleExtra: 'Sample: same loan, $50 extra a month',
    sampleTarget: 'Sample: $20,000 at 7% in 60 months',
    clear: 'Clear',
    copy: 'Copy result',
    copied: 'Copied!',
    downloadCsv: 'Download schedule (.csv)',
    payoffDate: 'Payoff date',
    payments: 'Payments',
    totalInterest: 'Total interest',
    totalPaid: 'Total paid',
    finalPayment: 'Final payment',
    firstMonthInterest: 'First month of interest',
    monthlyPayment: 'Monthly payment',
    requiredPayment: 'Payment needed',
    savingsTitle: 'What the extra payments save',
    monthsSaved: 'Months saved',
    interestSaved: 'Interest saved',
    basePlan: 'Without the extra payments',
    baseMonths: 'months',
    baseInterest: 'interest',
    scheduleTitle: 'Year-by-year schedule',
    year: 'Year',
    paid: 'Paid',
    principal: 'Principal',
    interest: 'Interest',
    balanceCol: 'Balance left',
    note: 'Estimates for planning, not a payoff quote. The math is fixed APR with interest charged monthly at APR / 12 on the remaining balance, no fees and no missed payments. Your lender may charge interest daily, so its quote can differ by a few dollars. If your payment does not cover one month of interest, the balance never falls.',
    empty: 'Enter your balance, APR and monthly payment to see your payoff date. Try the sample: $10,000 at 9% APR with $250 a month is paid off in 48 payments, in November 2030, with $1,933.88 of interest.',
    privacy: 'Privacy: every calculation runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More finance tools',
    siblings: [
      { href: '/tools/loan-payment-calculator', label: 'Loan Payment Calculator' },
      { href: '/tools/debt-payoff-calculator', label: 'Debt Payoff Calculator' },
      { href: '/tools/credit-card-payoff-calculator', label: 'Credit Card Payoff Calculator' },
      { href: '/tools/mortgage-calculator', label: 'Mortgage Calculator' },
    ],
  },
  es: {
    modeTitle: '¿Cuándo termino de pagar mi préstamo?',
    modeDate: 'Fecha de pago con mi cuota',
    modePayment: 'Cuota necesaria para una fecha',
    balance: 'Saldo del préstamo ($)',
    apr: 'APR (% al año)',
    payment: 'Pago mensual ($)',
    extra: 'Extra cada mes ($, opcional)',
    lump: 'Pago único ahora ($, opcional)',
    startMonth: 'Mes del primer pago',
    startYear: 'Año del primer pago',
    targetMonths: 'Pagar en (meses)',
    sample: 'Ejemplo: $10,000 al 9%, $250 al mes',
    sampleExtra: 'Ejemplo: mismo préstamo, $50 extra al mes',
    sampleTarget: 'Ejemplo: $20,000 al 7% en 60 meses',
    clear: 'Limpiar',
    copy: 'Copiar resultado',
    copied: '¡Copiado!',
    downloadCsv: 'Descargar tabla (.csv)',
    payoffDate: 'Fecha de liquidación',
    payments: 'Pagos',
    totalInterest: 'Intereses totales',
    totalPaid: 'Total pagado',
    finalPayment: 'Último pago',
    firstMonthInterest: 'Interés del primer mes',
    monthlyPayment: 'Pago mensual',
    requiredPayment: 'Cuota necesaria',
    savingsTitle: 'Lo que ahorran los pagos extra',
    monthsSaved: 'Meses ahorrados',
    interestSaved: 'Intereses ahorrados',
    basePlan: 'Sin los pagos extra',
    baseMonths: 'meses',
    baseInterest: 'de intereses',
    scheduleTitle: 'Tabla año por año',
    year: 'Año',
    paid: 'Pagado',
    principal: 'Capital',
    interest: 'Intereses',
    balanceCol: 'Saldo restante',
    note: 'Estimaciones para planificar, no una cotización de liquidación. La matemática es APR fija con intereses mensuales de APR / 12 sobre el saldo restante, sin comisiones ni pagos atrasados. Tu prestamista puede cobrar intereses a diario, así que su cotización puede diferir por unos dólares. Si tu pago no cubre un mes de intereses, el saldo nunca baja.',
    empty: 'Escribe tu saldo, APR y pago mensual para ver tu fecha de liquidación. Prueba el ejemplo: $10,000 al 9% APR con $250 al mes se liquida en 48 pagos, en noviembre de 2030, con $1,933.88 de intereses.',
    privacy: 'Privacidad: todos los cálculos corren localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más herramientas de finanzas',
    siblings: [
      { href: '/es/tools/calculadora-de-prestamos', label: 'Calculadora de Préstamos' },
      { href: '/es/tools/calculadora-para-pagar-deudas', label: 'Calculadora para Pagar Deudas' },
      { href: '/es/tools/calculadora-para-pagar-tarjeta-de-credito', label: 'Calculadora para Pagar Tarjeta de Crédito' },
      { href: '/es/tools/calculadora-de-hipoteca', label: 'Calculadora de Hipoteca' },
    ],
  },
};

const btnStyle = {
  padding: '10px 16px',
  borderRadius: 8,
  border: '1px solid #d1d5db',
  background: '#fff',
  cursor: 'pointer',
  fontSize: '0.9rem',
  fontWeight: 600,
};
const primaryBtnStyle = { ...btnStyle, background: '#2563eb', borderColor: '#2563eb', color: '#fff' };
const labelStyle = { fontSize: '0.95rem', fontWeight: 600 };
const inputStyle = {
  width: '100%',
  padding: 12,
  borderRadius: 10,
  border: '1px solid #d1d5db',
  fontSize: '0.95rem',
  boxSizing: 'border-box',
};
const tableStyle = { width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem', marginTop: 8 };
const thStyle = { textAlign: 'left', padding: '6px 8px', borderBottom: '2px solid #d1d5db' };
const tdStyle = { padding: '6px 8px', borderBottom: '1px solid #e5e7eb', verticalAlign: 'top' };

function fmtMoney(lang, value) {
  return value.toLocaleString(lang === 'es' ? 'es-US' : 'en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function numOr(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export default function LoanPayoffTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const monthNames = lang === 'es' ? MONTH_NAMES_ES : MONTH_NAMES_EN;
  const [mode, setMode] = useState('date');
  const [balance, setBalance] = useState(String(SAMPLE.balance));
  const [apr, setApr] = useState(String(SAMPLE.apr));
  const [payment, setPayment] = useState(String(SAMPLE.payment));
  const [extra, setExtra] = useState('0');
  const [lump, setLump] = useState('0');
  const [startMonth, setStartMonth] = useState(String(SAMPLE.startMonth));
  const [startYear, setStartYear] = useState(String(SAMPLE.startYear));
  const [targetMonths, setTargetMonths] = useState(String(SAMPLE_TARGET.months));
  const [copied, setCopied] = useState(false);

  const input = useMemo(() => ({
    balance: numOr(balance, 0),
    apr: numOr(apr, 0),
    payment: numOr(payment, 0),
    extra: numOr(extra, 0),
    lumpSum: numOr(lump, 0),
    startYear: numOr(startYear, 2026),
    startMonth: numOr(startMonth, 12),
  }), [balance, apr, payment, extra, lump, startYear, startMonth]);

  const plan = useMemo(() => (mode === 'date' ? payoffPlan(input) : null), [mode, input]);
  const comparison = useMemo(
    () => (mode === 'date' && plan && !plan.error ? compareWithExtra(input) : null),
    [mode, plan, input],
  );
  const target = useMemo(() => {
    if (mode !== 'payment') return null;
    const pmt = paymentForTarget(input.balance, input.apr, numOr(targetMonths, 0));
    if (pmt === null) return { error: 'bad-date' };
    const p = payoffPlan({ ...input, payment: pmt, extra: 0, lumpSum: 0 });
    return { payment: pmt, plan: p };
  }, [mode, input, targetMonths]);

  const firstMonthInterest = useMemo(() => {
    if (!Number.isFinite(input.balance) || !Number.isFinite(input.apr)) return null;
    return Math.round(input.balance * (input.apr / 100 / 12) * 100) / 100;
  }, [input]);

  const loadSample = (kind) => {
    if (kind === 'extra') {
      setBalance(String(SAMPLE_EXTRA.balance));
      setApr(String(SAMPLE_EXTRA.apr));
      setPayment(String(SAMPLE_EXTRA.payment));
      setExtra(String(SAMPLE_EXTRA.extra));
      setLump('0');
    } else {
      setBalance(String(SAMPLE.balance));
      setApr(String(SAMPLE.apr));
      setPayment(String(SAMPLE.payment));
      setExtra('0');
      setLump('0');
    }
    setStartMonth(String(SAMPLE.startMonth));
    setStartYear(String(SAMPLE.startYear));
    setMode('date');
  };

  const loadTargetSample = () => {
    setBalance(String(SAMPLE_TARGET.balance));
    setApr(String(SAMPLE_TARGET.apr));
    setTargetMonths(String(SAMPLE_TARGET.months));
    setStartMonth(String(SAMPLE.startMonth));
    setStartYear(String(SAMPLE.startYear));
    setMode('payment');
  };

  const copyResult = async () => {
    let lines = [];
    if (mode === 'date' && plan && !plan.error) {
      lines = [
        t.payoffDate + ': ' + payoffMonthLabel(plan, lang),
        t.payments + ': ' + plan.payments + ' (' + yearsMonthsLabel(plan.payments, lang) + ')',
        t.totalInterest + ': ' + fmtMoney(lang, plan.totalInterest),
        t.totalPaid + ': ' + fmtMoney(lang, plan.totalPaid),
        t.finalPayment + ': ' + fmtMoney(lang, plan.finalPayment),
      ];
      if (comparison) {
        lines.push(t.monthsSaved + ': ' + comparison.monthsSaved);
        lines.push(t.interestSaved + ': ' + fmtMoney(lang, comparison.interestSaved));
      }
    } else if (mode === 'payment' && target && !target.error && target.plan && !target.plan.error) {
      lines = [
        t.requiredPayment + ': ' + fmtMoney(lang, target.payment),
        t.payoffDate + ': ' + payoffMonthLabel(target.plan, lang),
        t.totalInterest + ': ' + fmtMoney(lang, target.plan.totalInterest),
        t.totalPaid + ': ' + fmtMoney(lang, target.plan.totalPaid),
      ];
    }
    if (!lines.length) return;
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  const downloadCsv = () => {
    if (mode !== 'date' || !plan || plan.error) return;
    const rows = [[t.year, t.payments, t.paid, t.principal, t.interest, t.balanceCol]];
    for (const row of plan.yearly) {
      rows.push([row.year, row.payments, row.paid.toFixed(2), row.principal.toFixed(2), row.interest.toFixed(2), row.balance.toFixed(2)]);
    }
    const csv = rows.map((row) => row.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
    const blob = new Blob([csv + '\n'], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'loan-payoff-schedule.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const errorKey = mode === 'date' ? (plan && plan.error) : (target && target.error);
  const errorText = errorKey ? (ERRORS[lang] || ERRORS.en)[errorKey] || errorKey : '';

  return (
    <div>
      <h2 style={{ fontSize: '1.15rem', margin: '0 0 8px' }}>{t.modeTitle}</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <button type="button" onClick={() => setMode('date')} style={mode === 'date' ? primaryBtnStyle : btnStyle}>{t.modeDate}</button>
        <button type="button" onClick={() => setMode('payment')} style={mode === 'payment' ? primaryBtnStyle : btnStyle}>{t.modePayment}</button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <button type="button" onClick={() => loadSample('base')} style={btnStyle}>{t.sample}</button>
        <button type="button" onClick={() => loadSample('extra')} style={btnStyle}>{t.sampleExtra}</button>
        <button type="button" onClick={loadTargetSample} style={btnStyle}>{t.sampleTarget}</button>
        <button type="button" onClick={() => { setBalance(''); setApr(''); setPayment(''); setExtra('0'); setLump('0'); setTargetMonths(''); }} style={btnStyle}>{t.clear}</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
        <div>
          <label htmlFor="lp-balance" style={labelStyle}>{t.balance}</label>
          <input id="lp-balance" type="number" min="0" value={balance} onChange={(e) => setBalance(e.target.value)} style={{ ...inputStyle, marginTop: 6 }} />
        </div>
        <div>
          <label htmlFor="lp-apr" style={labelStyle}>{t.apr}</label>
          <input id="lp-apr" type="number" min="0" max="100" step="0.1" value={apr} onChange={(e) => setApr(e.target.value)} style={{ ...inputStyle, marginTop: 6 }} />
        </div>
        {mode === 'date' ? (
          <>
            <div>
              <label htmlFor="lp-payment" style={labelStyle}>{t.payment}</label>
              <input id="lp-payment" type="number" min="0" value={payment} onChange={(e) => setPayment(e.target.value)} style={{ ...inputStyle, marginTop: 6 }} />
            </div>
            <div>
              <label htmlFor="lp-extra" style={labelStyle}>{t.extra}</label>
              <input id="lp-extra" type="number" min="0" value={extra} onChange={(e) => setExtra(e.target.value)} style={{ ...inputStyle, marginTop: 6 }} />
            </div>
            <div>
              <label htmlFor="lp-lump" style={labelStyle}>{t.lump}</label>
              <input id="lp-lump" type="number" min="0" value={lump} onChange={(e) => setLump(e.target.value)} style={{ ...inputStyle, marginTop: 6 }} />
            </div>
          </>
        ) : (
          <div>
            <label htmlFor="lp-target" style={labelStyle}>{t.targetMonths}</label>
            <input id="lp-target" type="number" min="1" value={targetMonths} onChange={(e) => setTargetMonths(e.target.value)} style={{ ...inputStyle, marginTop: 6 }} />
          </div>
        )}
        <div>
          <label htmlFor="lp-start-month" style={labelStyle}>{t.startMonth}</label>
          <select id="lp-start-month" value={startMonth} onChange={(e) => setStartMonth(e.target.value)} style={{ ...inputStyle, marginTop: 6 }}>
            {monthNames.map((m, i) => (
              <option key={i} value={i + 1}>{m}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="lp-start-year" style={labelStyle}>{t.startYear}</label>
          <input id="lp-start-year" type="number" min="1900" max="2200" value={startYear} onChange={(e) => setStartYear(e.target.value)} style={{ ...inputStyle, marginTop: 6 }} />
        </div>
      </div>

      {firstMonthInterest !== null && mode === 'date' && (
        <p style={{ color: '#6b7280', fontSize: '0.85rem', margin: '10px 0 0' }}>
          {t.firstMonthInterest}: {fmtMoney(lang, firstMonthInterest)}
        </p>
      )}

      {errorText ? (
        <p style={{ fontSize: '0.95rem', color: '#b91c1c', lineHeight: 1.7, margin: '16px 0 0', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 12px' }}>
          {errorText}
        </p>
      ) : mode === 'date' && plan && !plan.error ? (
        <div style={{ marginTop: 16 }}>
          <p style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 8px' }}>
            {t.payoffDate}: {payoffMonthLabel(plan, lang)}
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <tbody>
                <tr><td style={tdStyle}>{t.payments}</td><td style={tdStyle}><strong>{plan.payments}</strong> ({yearsMonthsLabel(plan.payments, lang)})</td></tr>
                <tr><td style={tdStyle}>{t.totalInterest}</td><td style={tdStyle}><strong>{fmtMoney(lang, plan.totalInterest)}</strong></td></tr>
                <tr><td style={tdStyle}>{t.totalPaid}</td><td style={tdStyle}><strong>{fmtMoney(lang, plan.totalPaid)}</strong></td></tr>
                <tr><td style={tdStyle}>{t.finalPayment}</td><td style={tdStyle}>{fmtMoney(lang, plan.finalPayment)}</td></tr>
              </tbody>
            </table>
          </div>
          {comparison && (
            <div style={{ marginTop: 16, background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '10px 12px' }}>
              <p style={{ fontWeight: 700, margin: '0 0 8px' }}>{t.savingsTitle}</p>
              <p style={{ fontSize: '0.95rem', margin: '0 0 4px' }}>{t.monthsSaved}: <strong>{comparison.monthsSaved}</strong> · {t.interestSaved}: <strong>{fmtMoney(lang, comparison.interestSaved)}</strong></p>
              <p style={{ fontSize: '0.9rem', color: '#374151', margin: 0 }}>
                {t.basePlan}: {comparison.base.payments} {t.baseMonths}, {fmtMoney(lang, comparison.base.totalInterest)} {t.baseInterest}.
              </p>
            </div>
          )}
          <div style={{ marginTop: 16 }}>
            <h3 style={{ fontSize: '1.05rem', margin: '0 0 8px' }}>{t.scheduleTitle}</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={thStyle}>{t.year}</th>
                    <th style={thStyle}>{t.payments}</th>
                    <th style={thStyle}>{t.paid}</th>
                    <th style={thStyle}>{t.principal}</th>
                    <th style={thStyle}>{t.interest}</th>
                    <th style={thStyle}>{t.balanceCol}</th>
                  </tr>
                </thead>
                <tbody>
                  {plan.yearly.map((row) => (
                    <tr key={row.year}>
                      <td style={tdStyle}>{row.year}</td>
                      <td style={tdStyle}>{row.payments}</td>
                      <td style={tdStyle}>{fmtMoney(lang, row.paid)}</td>
                      <td style={tdStyle}>{fmtMoney(lang, row.principal)}</td>
                      <td style={tdStyle}>{fmtMoney(lang, row.interest)}</td>
                      <td style={tdStyle}>{fmtMoney(lang, row.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            <button type="button" onClick={copyResult} style={primaryBtnStyle}>{copied ? t.copied : t.copy}</button>
            <button type="button" onClick={downloadCsv} style={btnStyle}>{t.downloadCsv}</button>
          </div>
        </div>
      ) : mode === 'payment' && target && !target.error && target.plan && !target.plan.error ? (
        <div style={{ marginTop: 16 }}>
          <p style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 8px' }}>
            {t.requiredPayment}: {fmtMoney(lang, target.payment)}
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <tbody>
                <tr><td style={tdStyle}>{t.payoffDate}</td><td style={tdStyle}><strong>{payoffMonthLabel(target.plan, lang)}</strong></td></tr>
                <tr><td style={tdStyle}>{t.payments}</td><td style={tdStyle}><strong>{target.plan.payments}</strong> ({yearsMonthsLabel(target.plan.payments, lang)})</td></tr>
                <tr><td style={tdStyle}>{t.totalInterest}</td><td style={tdStyle}><strong>{fmtMoney(lang, target.plan.totalInterest)}</strong></td></tr>
                <tr><td style={tdStyle}>{t.totalPaid}</td><td style={tdStyle}><strong>{fmtMoney(lang, target.plan.totalPaid)}</strong></td></tr>
              </tbody>
            </table>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            <button type="button" onClick={copyResult} style={primaryBtnStyle}>{copied ? t.copied : t.copy}</button>
          </div>
        </div>
      ) : (
        <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: 12 }}>{t.empty}</p>
      )}

      <p style={{ fontSize: '0.9rem', color: '#374151', lineHeight: 1.7, margin: '16px 0 12px', background: '#fef9c3', border: '1px solid #fde68a', borderRadius: 8, padding: '10px 12px' }}>
        {t.note}
      </p>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginTop: 24 }}>🔒 {t.privacy}</p>

      <div style={{ marginTop: 20 }}>
        <p style={{ fontWeight: 700, marginBottom: 8 }}>{t.seeAlso}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {t.siblings.map((s) => (
            <Link key={s.href} href={s.href} style={{ ...btnStyle, textDecoration: 'none', color: '#1d4ed8' }}>{s.label}</Link>
          ))}
        </div>
      </div>
    </div>
  );
}
