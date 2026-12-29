/* Spanish tool registry. Entries live in tools.es.a.js / tools.es.b.js
   (translated content); this module attaches the shared calculation
   functions from lib/calculations.js (math is locale-independent). */
import { TOOLS_ES_A } from './tools.es.a.js';
import { TOOLS_ES_B } from './tools.es.b.js';
import { TOOLS_ES_C } from './tools.es.c.js';
import { TOOLS_ES_D } from './tools.es.d.js';
import { TOOLS_ES_E } from './tools.es.e.js';
import { TOOLS_ES_F } from './tools.es.f.js';
import { TOOLS_ES_G } from './tools.es.g.js';
import { TOOLS_ES_H } from './tools.es.h.js';
import { TOOLS_ES_I } from './tools.es.i.js';
import { TOOLS_ES_J } from './tools.es.j.js';
import { TOOLS_ES_K } from './tools.es.k.js';
import { TOOLS_ES_L } from './tools.es.l.js';
import { TOOLS_ES_M } from './tools.es.m.js';
import { TOOLS_ES_N } from './tools.es.n.js';
import { TOOLS_ES_O } from './tools.es.o.js';
import { TOOLS_ES_P } from './tools.es.p.js';
import { TOOLS_ES_Q } from './tools.es.q.js';
import { TOOLS_ES_R } from './tools.es.r.js';
import { TOOLS_ES_S } from './tools.es.s.js';
import { TOOLS_ES_T } from './tools.es.t.js';
import { TOOLS_ES_U } from './tools.es.u.js';
import { TOOLS_ES_V } from './tools.es.v.js';
import { TOOLS_ES_W } from './tools.es.w.js';
import { TOOLS_ES_X } from './tools.es.x.js';
import { TOOLS_ES_Y } from './tools.es.y.js';
import { TOOLS_ES_Z } from './tools.es.z.js';
import { TOOLS_ES_AA } from './tools.es.aa.js';
import { TOOLS_ES_AB } from './tools.es.ab.js';
import { TOOLS_ES_AC } from './tools.es.ac.js';
import { TOOLS_ES_AD } from './tools.es.ad.js';
import { TOOLS_ES_AE } from './tools.es.ae.js';
import { TOOLS_ES_AF } from './tools.es.af.js';
import { TOOLS_ES_AG } from './tools.es.ag.js';
import { TOOLS_ES_AH } from './tools.es.ah.js';
import { TOOLS_ES_AI } from './tools.es.ai.js';
import { TOOLS_ES_AJ } from './tools.es.aj.js';
import { TOOLS_ES_AK } from './tools.es.ak.js';
import { TOOLS_ES_AL } from './tools.es.al.js';
import { TOOLS_ES_AM } from './tools.es.am.js';
import { TOOLS_ES_AN } from './tools.es.an.js';
import { TOOLS_ES_AO } from './tools.es.ao.js';
import { TOOLS_ES_AP } from './tools.es.ap.js';
import { TOOLS_ES_AQ } from './tools.es.aq.js';
import { TOOLS_ES_AR } from './tools.es.ar.js';
import { TOOLS_ES_AS } from './tools.es.as.js';
import { TOOLS_ES_AT } from './tools.es.at.js';
import { TOOLS_ES_AU } from './tools.es.au.js';
import { TOOLS_ES_AV } from './tools.es.av.js';
import { TOOLS_ES_AW } from './tools.es.aw.js';
import { TOOLS_ES_AX } from './tools.es.ax.js';
import { TOOLS_ES_AY } from './tools.es.ay.js';
import { TOOLS_ES_AZ } from './tools.es.az.js';
import { TOOLS_ES_BA } from './tools.es.ba.js';
import { TOOLS_ES_BB } from './tools.es.bb.js';
import { TOOLS_ES_BC } from './tools.es.bc.js';
import { TOOLS_ES_BD } from './tools.es.bd.js';
import { TOOLS_ES_BE } from './tools.es.be.js';
import { TOOLS_ES_BF } from './tools.es.bf.js';
import { TOOLS_ES_BG } from './tools.es.bg.js';
import { TOOLS_ES_BH } from './tools.es.bh.js';
import { TOOLS_ES_BI } from './tools.es.bi.js';
import { TOOLS_ES_BJ } from './tools.es.bj.js';
import { TOOLS_ES_BK } from './tools.es.bk.js';
import { TOOLS_ES_BL } from './tools.es.bl.js';
import { TOOLS_ES_BM } from './tools.es.bm.js';
import { TOOLS_ES_BN } from './tools.es.bn.js';
import { TOOLS_ES_BO } from './tools.es.bo.js';
import { TOOLS_ES_BP } from './tools.es.bp.js';
import { TOOLS_ES_BQ } from './tools.es.bq.js';
import { TOOLS_ES_BR } from './tools.es.br.js';
import { TOOLS_ES_BS } from './tools.es.bs.js';
import { TOOLS_ES_BT } from './tools.es.bt.js';
import { TOOLS_ES_BU } from './tools.es.bu.js';
import { TOOLS_ES_BV } from './tools.es.bv.js';
import { TOOLS_ES_BW } from './tools.es.bw.js';
import { TOOLS_ES_BX } from './tools.es.bx.js';
import { TOOLS_ES_BY } from './tools.es.by.js';
import {
  mortgage,
  affordability,
  loanpayment,
  emi,
  compound,
  savingsgoal,
  debtpayoff,
  refinance,
  autoloan,
  paycheck,
  creditcard,
  retirement,
  studentloan,
  networth,
  budget,
  emergencyfund,
  inflation,
  roi,
  collegesavings,
  dti,
  salaryhourly,
  carafford,
  rentvsbuy,
  homeequity,
  aprapy,
  tip,
  overtime,
  k401,
  savingsapy,
  capitalgains,
  loancompare,
  paycheckdetail,
  rothvstrad,
  biweekly,
  pagominimo,
  textCharStats,
  textWordStats,
  textCaseStats,
  qrCodeStats,
  wifiQrStats,
  payStubStats,
  passwordStats,
  jsonStats,
  uuidStats,
  loremStats,
  stopwatchStats,
  hexStats,
  barcodeStats,
  imageStats,
  base64Stats,
  urlStats,
  diffStats,
  jsonCsvStats,
  timestampStats,
  jwtStats,
  markdownStats,
  regexStats,
  cronStats,
  resizeStats,
  gradientStats,
  paletteStats,
  htmlEntitiesStats,
  xmlStats,
  yamlStats,
  cssMinifierStats,
  jsMinifierStats,
  htmlMinifierStats,
  htmlToTextStats,
  jsonToXmlStats,
  imageBase64Stats,
  sqlFormatterStats,
  passwordStrengthStats,
  hashStats,
  asciiArtStats,
  markdownTableStats,
  xmlToJsonStats,
  readabilityStats,
  jsonToYamlStats,
  binaryStats,
  dedupeStats,
  rot13Stats,
  isbnStats,
  textRepeaterStats,
  ccValidatorStats,
  routingNumberStats,
  swiftBicStats,
  loanPayoffStats,
  slugStats,
  romanStats,
  clabeStats,
  curpStats,
  rfcStats,
  orcidStats,
  rucStats,
  pyRucStats,
  veRifStats,
  uyRutStats,
  gtNitStats,
  doRncStats,
  niCedulaStats,
  paCedulaStats,
  crCedulaStats,
  svDuiStats,
  hnDniStats,
  cuCarnetStats,
  boCiStats,
  ghGhanaStats,
  keKraStats,
  zaSarsStats,
  ngTinStats,
  zwTinStats,
  rwTinStats,
  bwTinStats,
  mzNuitStats,
  muTanStats,
} from './calculations.js';

const CALC = {
  mortgage,
  affordability,
  loanpayment,
  emi,
  compound,
  savingsgoal,
  debtpayoff,
  refinance,
  autoloan,
  paycheck,
  creditcard,
  retirement,
  studentloan,
  networth,
  budget,
  emergencyfund,
  inflation,
  roi,
  collegesavings,
  dti,
  salaryhourly,
  carafford,
  rentvsbuy,
  homeequity,
  aprapy,
  tip,
  overtime,
  k401,
  savingsapy,
  capitalgains,
  loancompare,
  paycheckdetail,
  rothvstrad,
  biweekly,
  pagominimo,
  textCharStats,
  textWordStats,
  textCaseStats,
  qrCodeStats,
  wifiQrStats,
  payStubStats,
  passwordStats,
  jsonStats,
  uuidStats,
  loremStats,
  stopwatchStats,
  hexStats,
  barcodeStats,
  imageStats,
  base64Stats,
  urlStats,
  diffStats,
  jsonCsvStats,
  timestampStats,
  jwtStats,
  markdownStats,
  regexStats,
  cronStats,
  resizeStats,
  gradientStats,
  paletteStats,
  htmlEntitiesStats,
  xmlStats,
  yamlStats,
  cssMinifierStats,
  jsMinifierStats,
  htmlMinifierStats,
  htmlToTextStats,
  jsonToXmlStats,
  imageBase64Stats,
  sqlFormatterStats,
  passwordStrengthStats,
  hashStats,
  asciiArtStats,
  markdownTableStats,
  xmlToJsonStats,
  readabilityStats,
  jsonToYamlStats,
  binaryStats,
  dedupeStats,
  rot13Stats,
  isbnStats,
  textRepeaterStats,
  ccValidatorStats,
  routingNumberStats,
  swiftBicStats,
  loanPayoffStats,
  slugStats,
  romanStats,
  clabeStats,
  curpStats,
  rfcStats,
  orcidStats,
  rucStats,
  pyRucStats,
  veRifStats,
  uyRutStats,
  gtNitStats,
  doRncStats,
  niCedulaStats,
  paCedulaStats,
  crCedulaStats,
  svDuiStats,
  hnDniStats,
  cuCarnetStats,
  boCiStats,
  ghGhanaStats,
  keKraStats,
  zaSarsStats,
  ngTinStats,
  zwTinStats,
  rwTinStats,
  bwTinStats,
  mzNuitStats,
  muTanStats,
};

export const TOOLS_ES = [...TOOLS_ES_A, ...TOOLS_ES_B, ...TOOLS_ES_C, ...TOOLS_ES_D, ...TOOLS_ES_E, ...TOOLS_ES_F, ...TOOLS_ES_G, ...TOOLS_ES_H, ...TOOLS_ES_I, ...TOOLS_ES_J, ...TOOLS_ES_K, ...TOOLS_ES_L, ...TOOLS_ES_M, ...TOOLS_ES_N, ...TOOLS_ES_O, ...TOOLS_ES_P, ...TOOLS_ES_Q, ...TOOLS_ES_R, ...TOOLS_ES_S, ...TOOLS_ES_T, ...TOOLS_ES_U, ...TOOLS_ES_V, ...TOOLS_ES_W, ...TOOLS_ES_X, ...TOOLS_ES_Y, ...TOOLS_ES_Z, ...TOOLS_ES_AA, ...TOOLS_ES_AB, ...TOOLS_ES_AC, ...TOOLS_ES_AD, ...TOOLS_ES_AE, ...TOOLS_ES_AF, ...TOOLS_ES_AG, ...TOOLS_ES_AH, ...TOOLS_ES_AI, ...TOOLS_ES_AJ, ...TOOLS_ES_AK, ...TOOLS_ES_AL, ...TOOLS_ES_AM, ...TOOLS_ES_AN, ...TOOLS_ES_AO, ...TOOLS_ES_AP, ...TOOLS_ES_AQ, ...TOOLS_ES_AR, ...TOOLS_ES_AS, ...TOOLS_ES_AT, ...TOOLS_ES_AU, ...TOOLS_ES_AV, ...TOOLS_ES_AW, ...TOOLS_ES_AX, ...TOOLS_ES_AY, ...TOOLS_ES_AZ, ...TOOLS_ES_BA, ...TOOLS_ES_BB, ...TOOLS_ES_BC, ...TOOLS_ES_BD, ...TOOLS_ES_BE, ...TOOLS_ES_BF, ...TOOLS_ES_BG, ...TOOLS_ES_BH, ...TOOLS_ES_BI, ...TOOLS_ES_BJ, ...TOOLS_ES_BK, ...TOOLS_ES_BL, ...TOOLS_ES_BM, ...TOOLS_ES_BN, ...TOOLS_ES_BO, ...TOOLS_ES_BP, ...TOOLS_ES_BQ, ...TOOLS_ES_BR, ...TOOLS_ES_BS, ...TOOLS_ES_BT, ...TOOLS_ES_BU, ...TOOLS_ES_BV, ...TOOLS_ES_BW, ...TOOLS_ES_BX, ...TOOLS_ES_BY].map((entry) => {
  const calculate = CALC[entry.calcKey];
  if (!calculate) throw new Error('Unknown calcKey: ' + entry.calcKey);
  return { ...entry, calculate };
});

export function getToolEs(slug) {
  return TOOLS_ES.find((t) => t.slug === slug);
}

export function getAllToolSlugsEs() {
  return TOOLS_ES.map((t) => t.slug);
}

/* Related calculators for a Spanish blog post: same word-overlap scoring
   as lib/tools.js relatedToolsFor, against the Spanish tool registry. */
const TOOL_STOPWORDS_ES = new Set(
  'el,la,los,las,un,una,de,del,en,que,con,por,para,como,se,sus,son,este,esta,estos,estas,ese,esa,cuando,donde,cual,quien,puede,puedes,tu,tus,hacer,hace,deberia,calculadora,calculadoras,guia,guias,explicado,diferencia,entre'.split(',')
);

function toolWordsEs(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((w) => w.length > 2 && !TOOL_STOPWORDS_ES.has(w));
}

export function relatedToolsForEs(post, limit = 3) {
  if (!post) return [];
  const postSet = new Set(toolWordsEs([post.slug, post.title, post.keywords].join(' ')));
  if (!postSet.size) return [];
  return TOOLS_ES.map((t) => {
    const tSet = new Set(toolWordsEs([t.slug, t.name, t.category, t.keywords].join(' ')));
    let score = 0;
    for (const w of postSet) if (tSet.has(w)) score += w.length > 5 ? 2 : 1;
    return { tool: t, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.tool);
}
