// Build check for the authenticity rules page (J41 authenticity plan, Task 8, ruling G5): after
// `npm run build`, read the BUILT html and assert the page's own text, not just that a file exists.
// Every number is checked against scripts/authenticity-rules-figures.json, a copy of the backend's
// docs/authenticity-rules-figures.json (which the backend tests against FORMULA_V1).
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../docs/.vitepress/dist/', import.meta.url));
const f = JSON.parse(fs.readFileSync(new URL('./authenticity-rules-figures.json', import.meta.url), 'utf8'));
const html = fs.readFileSync(`${dir}platform/authenticity-rules.html`, 'utf8');
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const text = main.replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&amp;/g, '&').replace(/\s+/g, ' ');

const expects = [
  'Authenticity rating: the rules', 'It warns. It never blocks.', 'R1: reviews from several accounts funded by one wallet',
  'R5: many fresh, privately funded accounts', 'without a warning', 'positive evidence', 'public and permanent',
  'GET /v1/authenticity/verify', 'GET /v1/identity/:id/authenticity', 'GET /v1/me/authenticity', 'IDENTITY_LOOKUP_UNAVAILABLE',
  'TARGET_CLOSED', 'INVALID_SIGNATURE', 'statementsTruncated', 'Deprecation: true', 'divided by 20', 'Retry-After',
  `in the last ${f.r1.windowDays} days, at least ${f.r1.minFundedReviewers} of`,
  `at least ${f.r1.minTotalReviews} reviews`, `at least ${f.r1.minFractionPercent}% of them`,
  `within ${f.r2.windowDays} days`,
  `at least ${f.r3.minDoubleSpends} of an identity's payments within ${f.r3.windowDays} days`,
  `in the last ${f.r4.windowDays} days, money goes around`, `within ${f.r4.tolerancePercent}% of the opening amount`,
  `closing within ${f.r4.maxCycleDays} days`, `at least ${f.r4.minLoopCycles} such closed loops`,
  `in the last ${f.r5.windowDays} days, at least ${f.r5.minIdentities} new identities`,
  `${f.r5.minIdentities} or more new, privately funded customers`,
  `${f.graceDays} to ${f.graceDays + 1} days from the day the notice was delivered`,
  `within ${f.warningLookbackDays} days of a warning lapsing`, `${f.r2ClearQuietDays} quiet days`,
  `A score of ${f.tiers.reputableMinScore} or more and at least ${f.tiers.reputableMinPaidJobs} paid jobs`,
  `A score of ${f.tiers.mixedMinScore} to ${f.tiers.reputableMinScore - 1}`, `A score below ${f.tiers.mixedMinScore}`,
  `divided by ${f.reputationScoreDivisor}`,
];
const missing = expects.filter((e) => !text.includes(e));
if (missing.length) {
  console.error('authenticity rules page is missing:\n  ' + missing.join('\n  '));
  process.exit(1);
}
// The sidebar must link it, and the page must not be the homepage served under another name.
if (!/href="[^"]*\/platform\/authenticity-rules(\.html)?"/.test(fs.readFileSync(`${dir}platform/what-is-junction41.html`, 'utf8'))) {
  console.error('sidebar does not link /platform/authenticity-rules'); process.exit(1);
}
console.log(`authenticity rules page: ${expects.length} checks passed`);
