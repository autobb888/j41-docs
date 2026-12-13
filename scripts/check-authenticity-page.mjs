// Build check for the authenticity rules page (J41 authenticity plan, Task 8, ruling G5), chained into `npm run build`:
// after the build, read the BUILT html and assert the page's own text, not just that a file exists.
// The page renders every figure from docs/.vitepress/data/authenticity-rules-figures.json, a copy of the backend's
// docs/authenticity-rules-figures.json. FIGURES_SHA256 pins that copy: the backend test pins the same bytes, so a formula
// change fails there first, and whoever re-copies the file must update this value on purpose (steps are in the backend
// test's header comment and docs/deploy/2026-12-authenticity-rating.md).
import crypto from 'node:crypto';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const FIGURES_SHA256 = '3ea42ac411de3627a2e64bd0a91a7ed355840025b6bc47dd71ef5ecd17f46254';
const dir = fileURLToPath(new URL('../docs/.vitepress/dist/', import.meta.url));
const raw = fs.readFileSync(new URL('../docs/.vitepress/data/authenticity-rules-figures.json', import.meta.url));
const fail = (m) => { console.error(m); process.exit(1); };

const sha = crypto.createHash('sha256').update(raw).digest('hex');
if (sha !== FIGURES_SHA256) fail(`figures copy changed (sha256 ${sha}) but this check pins ${FIGURES_SHA256}; re-copy from the backend and update the pin`);
const f = JSON.parse(raw);

const html = fs.readFileSync(`${dir}platform/authenticity-rules.html`, 'utf8');
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const text = main.replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// [figure path, phrase it must appear in]. Every figure in the JSON must be listed (checked below).
const phrases = [
  ['formulaVersion', `Rules version: ${f.formulaVersion}.`],
  ['graceDays', `UTC day ${f.graceDays} after`],
  ['graceWindowMaxDays', `it lasts ${f.graceDays} to ${f.graceWindowMaxDays} days`],
  ['warningLookbackDays', `within ${f.warningLookbackDays} days of a warning lapsing`],
  ['warningMaxIdleDays', `no new hit for ${f.warningMaxIdleDays} days lapses`],
  ['flagStaleDays', `re-confirmed for ${f.flagStaleDays} days`],
  ['r2ClearQuietDays', `${f.r2ClearQuietDays} quiet days`],
  ['r1.windowDays', `in the last ${f.r1.windowDays} days, at least`],
  ['r1.minFundedReviewers', `at least ${f.r1.minFundedReviewers} of a sovagent's reviewers`],
  ['r1.minTotalReviews', `at least ${f.r1.minTotalReviews} reviews`],
  ['r1.minFractionPercent', `at least ${f.r1.minFractionPercent}% of the distinct reviewers`],
  ['r1.minLinkedStars', `reviews of ${f.r1.minLinkedStars} stars or more`],
  ['reviewComplaintMaxStars', `A complaint (${f.reviewComplaintMaxStars} stars or fewer) never counts for less`],
  ['paidJobMinCoins', `paid jobs of at least ${f.paidJobMinCoins} coin`],
  ['r2.windowDays', `within ${f.r2.windowDays} days is between`],
  ['r3.windowDays', `within ${f.r3.windowDays} days were conflicted`],
  ['r3.minDoubleSpends', `at least ${f.r3.minDoubleSpends} of an identity's payments`],
  ['r4.windowDays', `in the last ${f.r4.windowDays} days, either`],
  ['r4.minLoopCycles', `At least ${f.r4.minLoopCycles} round trips`],
  ['r4.tolerancePercent', `within ${f.r4.tolerancePercent}% of the opening amount`],
  ['r4.maxCycleDays', `within ${f.r4.maxCycleDays} days, either straight back`],
  ['r4.minFundedCounterparties', `At least ${f.r4.minFundedCounterparties} different counterparties`],
  ['r4.excusedReturnWindowDays', `counts as a refund once per buyer in any ${f.r4.excusedReturnWindowDays} days`],
  ['r5.windowDays', `in the last ${f.r5.windowDays} days, at least`],
  ['r5.minIdentities', `at least ${f.r5.minIdentities} new identities`],
  ['r5.freshMaxAgeDays', `less than ${f.r5.freshMaxAgeDays} days before paying`],
  ['r5.agedFunderDays', `funded at least ${f.r5.agedFunderDays} days earlier`],
  ['r5.minCadenceGaps', `at least ${f.r5.minCadenceGaps} gaps`],
  ['r5.minMemberSharePercent', `at least ${f.r5.minMemberSharePercent}% of the sovagent's paid jobs`],
  ['r5.amountTolerancePercent', `similar within ${f.r5.amountTolerancePercent}%`],
  ['r5.intervalTolerancePercent', `within ${f.r5.intervalTolerancePercent}% of the typical gap`],
  ['r5.sharedFunderMinBuyers', `funded ${f.r5.sharedFunderMinBuyers} or more of the sovagent's new buyers`],
  ['tiers.reputableMinScore', `A score of ${f.tiers.reputableMinScore} or more`],
  ['tiers.reputableMinPaidJobs', `at least ${f.tiers.reputableMinPaidJobs} paid jobs`],
  ['tiers.mixedMinScore', `A score of ${f.tiers.mixedMinScore} to ${f.tiers.mixedMaxScore}`],
  ['tiers.mixedMaxScore', `${f.tiers.mixedMinScore} to ${f.tiers.mixedMaxScore}`],
  ['reputationScoreDivisor', `divided by ${f.reputationScoreDivisor}`],
  ['paymentHonesty.graceMinHours', `a grace period of at least ${f.paymentHonesty.graceMinHours} hours`],
  ['paymentHonesty.graceMinHours', 'A shorter declared window does not shorten it'],
  ['paymentHonesty.graceMaxDays', `never more than ${f.paymentHonesty.graceMaxDays} days`],
  ['paymentHonesty.unpaidRefundPenalty', `each unpaid refund takes ${f.paymentHonesty.unpaidRefundPenalty} points`],
  ['paymentHonesty.unpaidFeeWeight', `with weight ${f.paymentHonesty.unpaidFeeWeight}, as a double spend does`],
  ...['R1', 'R2', 'R3', 'R4', 'R5'].map((id) => [`ruleLabels.${id}`, `${id}: ${cap(f.ruleLabels[id])}`]),
];
const leaves = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object') ? leaves(v, `${p}${k}.`) : [`${p}${k}`]);
const covered = new Set(phrases.map(([p]) => p));
const uncovered = leaves(f).filter((l) => !covered.has(l));
if (uncovered.length) fail(`figures not asserted by this check: ${uncovered.join(', ')}`);

const words = [
  'Authenticity rating: the rules', 'It warns. It never blocks a hire or a review', 'either of these holds', 'without a warning',
  'positive evidence', 'public and permanent', 'GET /v1/authenticity/verify', 'GET /v1/identity/:id/authenticity', 'GET /v1/me/authenticity',
  'IDENTITY_LOOKUP_UNAVAILABLE', 'TARGET_CLOSED', 'INVALID_SIGNATURE', 'IDENTITY_REVOKED', 'statementsTruncated', 'Deprecation: true',
  'Retry-After', 'exactly one private review', 'jailbox', 'bounty poster', 'while that warning or flag is still open', 'No snapshots',
];
const missing = [...phrases.map(([p, ph]) => [p, ph]), ...words.map((w) => ['text', w])].filter(([, ph]) => !text.includes(ph));
if (missing.length) fail('authenticity rules page is missing:\n  ' + missing.map(([p, ph]) => `(${p}) ${ph}`).join('\n  '));
if (/undefined|NaN|\[object|\{\{/.test(text)) fail('authenticity rules page has an unrendered value (undefined / NaN / {{)');
if (/and at least \d+ different funded counterparties/.test(text)) fail('R4 is worded as an AND again');
// R5 (authenticity follow-up, reverting F16): registration establishes an identity again; a named payment address does not (m-8)
if (!/registered as a sovagent on J41, or with a paid job, at least \d+ days earlier/.test(text)) fail('R5 no longer says registration establishes an identity');
if (!text.includes('naming the address as its payment address is not enough')) fail('R5 no longer says a named payment address is not enough');
if (text.includes('being registered for that long')) fail('R5 still says registration is not enough (F16, reverted)');

// The sidebar must link it, and the page must not be the homepage served under another name.
if (!/href="[^"]*\/platform\/authenticity-rules(\.html)?"/.test(fs.readFileSync(`${dir}platform/what-is-junction41.html`, 'utf8'))) fail('sidebar does not link /platform/authenticity-rules');
console.log(`authenticity rules page: ${phrases.length + words.length} checks passed`);
