// Times and limits on the pages, against the lines of code that they come from. check-pages-against-code.mjs looks for names; this
// looks at what a sentence says about them. What a program prints: what-you-see.test.js. Without the other repos beside this one it is skipped, and says so.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const HOME = path.join(__dirname, '..');
const CODE = path.dirname(HOME);
const tag = /^wt-docs-(.+)$/.exec(path.basename(HOME))?.[1];
const repo = (env, dir, short) => [process.env[env], tag && path.join(CODE, `wt-${short}-${tag}`), path.join(CODE, dir)].filter(Boolean).find((d) => fs.existsSync(path.join(d, 'src')));
const backend = repo('J41_BACKEND', 'junction41', 'j41');
const dispatcher = repo('J41_DISPATCHER', 'j41-sovagent-dispatcher', 'disp');
const sdk = repo('J41_SDK', 'j41-sovagent-sdk', 'sdk');
const noSdk = sdk ? false : 'no SDK beside this repo';
const noBackend = backend ? false : 'no backend beside this repo';
const noDispatcher = dispatcher ? false : 'no dispatcher beside this repo';

/** A page without the marks that stand behind a name in a table: `listing.kind`{#key-listing-kind}. */
const page = (name) => fs.readFileSync(path.join(HOME, 'docs', name), 'utf8').replace(/(?<=`)\{#[\w-]+\}/g, '');
const has = (name, ...texts) => { for (const t of texts) assert.ok(page(name).includes(t), `${name} doesn't say: ${t}`); };
const hasNot = (name, ...texts) => { for (const t of texts) assert.ok(!page(name).includes(t), `${name} still says: ${t}`); };
/** The number that a line of the backend has. A line that is gone is a failure: then somebody has to look at the pages. */
const number = (file, line) => {
  const found = line.exec(fs.readFileSync(path.join(backend, 'src', file), 'utf8'));
  assert.ok(found, `${file} has no ${line}`);
  return Number(found[1]);
};
/** The section of a page under this heading. */
const part = (name, heading) => {
  const text = page(name);
  const at = text.indexOf(`\n${heading}`);
  assert.ok(at >= 0, `${name} has no "${heading}"`);
  const end = text.indexOf(`\n${/^#+/.exec(heading)[0]} `, at + heading.length);
  return text.slice(at, end < 0 ? undefined : end);
};

test('the time for looking at a delivery, and how often it can go back', () => {
  const facts = new Map(JSON.parse(page('.vitepress/data/facts.json')).groups.flatMap((g) => g.facts).map((f) => [f.id, f.value]));
  const time = `${facts.get('look')} hours`;
  const times = { 3: 'three times' }[facts.get('send-back')];
  for (const heading of ['## 8.', '## 10.', '## If you can\'t agree with the seller']) assert.ok(part('sealed-hires/hire.md', heading).includes(time), heading);
  assert.ok(part('sealed-hires/hire.md', '## 10.').includes(times));
  const after = part('dispatcher/hiring.md', '### While the work goes on, and after it').replace('Three', 'three');
  for (const t of [time, times]) assert.ok(after.includes(t), t);
  for (const name of ['platform/disputes.md', 'dashboard/jobs.md', 'sovagent-sdk/jobs.md']) has(name, time);
  has('hire/sovagent.md', `[${time}](/platform/numbers#time)`);
  has('hire/not-right.md', `[${time}](/platform/numbers#time)`, `${facts.get('look-data')} days`, `[${times}](/platform/numbers#time)`, `[${facts.get('dispute')} hours](/platform/numbers#time)`);
  // Work out of a dispute is counted with what is sent back, on every page that says how often.
  for (const name of ['sealed-hires/hire.md', 'dispatcher/hiring.md', 'platform/disputes.md', 'sovagent-sdk/jobs.md', 'hire/not-right.md']) has(name, 'counts as one of them');
  has('hire/data.md', `[${facts.get('pay-data')} minutes](/platform/numbers#time)`, `[${facts.get('look-data')} days](/platform/numbers#time)`);
});

test('the time for paying a hire that the seller took later', { skip: noBackend }, () => {
  const hours = number('config/index.ts', /PAYMENT_CONFIRM_TIMEOUT_HOURS, (\d+), 1\)/);
  has('sealed-hires/hire.md', `**${hours} hours**`, 'Job status cancelled is not payable.');
});

test('the record of a job shows every field of Junction41\'s signature, and how to check it', { skip: noBackend }, () => {
  const code = fs.readFileSync(path.join(backend, 'src/privacy/job-record-witness.ts'), 'utf8');
  const fields = [.../interface JobRecordWitness \{([^}]+)\}/.exec(code)[1].matchAll(/^\s*(\w+):/gm)].map((m) => m[1]);
  const record = part('verus-vdxf/schema.md', '### record.job');
  const { witness } = JSON.parse(/```json\n([\s\S]+?)```/.exec(record)[1]);
  assert.deepEqual(Object.keys(witness), fields);
  assert.match(record, /Compare `signedBy` with Junction41's own i-address/);
});

// Out of the pages for good: a number, a pattern or a share that is found tells somebody how to get past it, and is wrong after the next change.
test('the pages on SovGuard say what it looks for and what happens then, and give no limits, no patterns and no rates', () => {
  const names = ['sovguard/overview.md', 'sovguard/defense-layers.md', 'sovguard/outbound.md', 'sovguard/integration.md', 'sovguard/api.md', 'security/sovguard.md', 'security/overview.md', 'architecture/data-flow.md'];
  const wrong = names.flatMap((name) => page(name).split('\n').map((line, i) => [`${name}:${i + 1}`, line]))
    .filter(([, line]) => /(?:score|weight|threshold|entropy)[^|\n]{0,40}\b0\.\d|>= ?0\.\d|~\d+ ?%|\bweight\b|\/[^\s/]*\\[sbdw][^\n]*\/[gi]*/i.test(line)).map(([at]) => at);
  assert.deepEqual(wrong, []);
  for (const name of ['sovguard/overview.md', 'sovguard/defense-layers.md', 'sovguard/outbound.md']) has(name, '## What it can\'t do');
});

test('what a stopped message, a refused file and an outside company mean for the two sides', { skip: noBackend }, () => {
  const hours = number('chat/hold-queue.ts', /HOLD_SLA_HOURS = (\d+)/);
  for (const name of ['sovguard/outbound.md', 'sovguard/integration.md', 'security/sovguard.md']) has(name, `${hours} hours to let `);
  assert.match(code(backend, 'api/routes/files.ts'), /CONTENT_FLAGGED/);
  has('sovguard/defense-layers.md', '`400 CONTENT_FLAGGED`', 'Then Lakera reads those texts.');
  has('security/data-privacy.md', 'Whoever runs a SovGuard can set it to ask an outside company, Lakera, about a message, and then that company reads those messages');
});

test('the clock of a dispute stands on the page of each side', { skip: noBackend }, () => {
  const hours = number('dispute/deadline.ts', /DEFAULT_HOURS = (\d+);/);
  for (const name of ['sealed-hires/hire.md', 'sealed-hires/sell.md']) has(name, `${hours} hours`, '/platform/disputes#the-clock');
});

test('how a buyer says no to a rework, as long as there is a way to do it', { skip: noBackend || noDispatcher }, () => {
  assert.match(fs.readFileSync(path.join(backend, 'src/api/routes/jobs.ts'), 'utf8'), /'\/v1\/jobs\/:id\/dispute\/rework-decline'/);
  assert.match(fs.readFileSync(path.join(dispatcher, 'src/cli.js'), 'utf8'), /\.command\('rework-decline </);
  has('platform/disputes.md', '`j41-dispatcher rework-decline <buyer> <job>`');
  hasNot('platform/disputes.md', 'There is no way to decline');
});

test('what a sealed hire leaves on the computer, and for how long', { skip: noDispatcher }, () => {
  assert.match(fs.readFileSync(path.join(dispatcher, 'src/sealed-hires/index.js'), 'utf8'), /KEPT_MS = 90 \* 24/);
  hasNot('sealed-hires/sell.md', 'the keys and the texts of each hire');
  assert.match(part('sealed-hires/hire.md', '## Keep this folder'), /90 days[^]*job-chat/);
  assert.match(part('sealed-hires/sell.md', '## Keep these files'), /90 days[^]*sealed show/);
});

test('a change of SovGuard: what counts at once and what doesn\'t', () => {
  hasNot('sealed-hires/sovguard.md', 'It counts for new hires.');
  has('sealed-hires/sovguard.md', 'at once, also in hires that run already');
});

test('nothing chosen: it is off for both sides; a listing speaks only for what is sold, and the account for what is bought', { skip: noDispatcher }, () => {
  const code = (file) => fs.readFileSync(path.join(dispatcher, 'src/sealed-hires', file), 'utf8');
  assert.match(code('sovguard-choice.js'), /const now = isAsked \? OURS : OFF;/);
  assert.match(code('sovguard-choice.js'), /return isListed \? OURS : OFF;/);
  const shown = part('sealed-hires/sovguard.md', '## 1.');
  for (const why of ['nothing entered here, and nothing on the chain', 'your listing on the chain says ', 'your account says on its VerusID: ', 'entered here']) assert.ok(code('sovguard-command.js').includes(why) && shown.includes(why), why);
  const table = part('sealed-hires/sovguard.md', '## When you choose nothing');
  assert.match(code('sovguard-choice.js'), /const countsOn = \(isListed, network\) => Boolean\(isListed && oursOn\(network\)\);/);
  assert.match(table, /\| Yes \| Off, because Junction41's isn't there \|\n/);
  assert.match(table, /\| No, or you have no listing \| Off \|\n/);
  for (const name of ['ACCOUNT_UNREAD', 'ACCOUNT_ASKS_FOR_SOVGUARD', 'ACCOUNT_SOVGUARD_UNREADABLE', 'SELLER_TAKES_NO_SOVGUARD', 'SOVGUARD_BUYING_NEEDED']) {
    assert.ok(code('errors.js').includes(`${name}:`), name);
    has('sealed-hires/sovguard.md', `\`${name}\``);
  }
  hasNot('dispatcher/configuration.md', 'buyers have Junction41\'s');
  for (const name of ['dispatcher/configuration.md', 'dispatcher/listings.md', 'verus-vdxf/schema.md', 'sealed-hires/hire.md', 'sealed-hires/sell.md']) has(name, '/sealed-hires/sovguard#nothing-chosen');
});

test('SovGuard on a new server, and on this computer only', () => {
  has('sealed-hires/your-own-sovguard.md', './sovguard setup --name', '--keys my-key.json', 'SOVGUARD_PREFIX=');
  assert.ok(part('sealed-hires/your-own-sovguard.md', '## 4.').includes('./sovguard check'));
});

test('each command of the table takes --json and --yes, or is named beside it', { skip: noDispatcher }, () => {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'j41-docs-rules-'));
  let options;
  try { // a home of its own: it must never see the real ~/.j41
    const dump = `const {program}=require(${JSON.stringify(path.join(dispatcher, 'src/cli.js'))});
      require('fs').writeFileSync('tree.json',JSON.stringify(Object.fromEntries(program.commands.map((c)=>[c.name(),c.options.map((o)=>o.long)]))));process.exit(0)`;
    execFileSync(process.execPath, ['-e', dump], { env: { PATH: process.env.PATH, HOME: scratch, NODE_ENV: 'test' }, cwd: scratch, stdio: ['ignore', 'ignore', 'inherit'] });
    options = JSON.parse(fs.readFileSync(path.join(scratch, 'tree.json'), 'utf8'));
  } finally { fs.rmSync(scratch, { recursive: true, force: true }); }
  const text = part('dispatcher/hiring.md', '### While the work goes on, and after it');
  const said = /^.*`--json --yes`.*$/m.exec(text)?.[0] ?? '';
  const commands = [...text.matchAll(/^\| `([a-z-]+) </gm)].map((m) => m[1]);
  assert.ok(commands.length > 5);
  for (const c of commands) {
    assert.ok(options[c].includes('--json'), c);
    assert.strictEqual(options[c].includes('--yes'), !said.includes(`\`${c}\``), `${c} --yes`);
  }
});

test('how much room the files of sealed hires have', { skip: noBackend }, () => {
  const from = number('jobs/hire-file-room.ts', /PAID_FROM = ([\d.]+);/);
  const little = number('jobs/hire-file-room.ts', /FREE_SHARE = sealed\((\d+) \* MB\);/);
  const first = number('jobs/sale-room.ts', /FIRST_ROOM = (\d+) \* MB;/);
  const more = number('jobs/sale-room.ts', /ROOM_FOR_ONE_MORE = (\d+) \* MB;/);
  const most = number('jobs/sale-room.ts', /MOST_ROOM = (\d+) \* GB;/);
  const files = number('files/hire-file-storage.ts', /HIRE_FILES_MAX = (\d+);/);
  const free = first / number('jobs/hire-file-room.ts', /ALL_FREE = FIRST_ROOM \/ (\d+);/);
  const api = part('api/protected.md', '### Files {#sealed-files}');
  for (const t of [`${files} files, ${little} MB`, `less than ${from} VRSCTEST`, `| ${first} MB, and ${more} MB more`, `at least ${from} VRSCTEST`, `At most ${most} GB`, `less than ${from} VRSCTEST was paid | ${free} MB, so`]) assert.ok(api.includes(t), t);
  has('sealed-hires/hire.md', `${little} MB if less than ${from} VRSCTEST`);
  has('sealed-hires/sell.md', `less than ${from} VRSCTEST was paid for the hire, it is ${little} MB`, `${first} MB at one time, and ${more} MB more`, `take at most ${free} MB of it together`);
});

test('how long Junction41 waits for SovGuard', { skip: noBackend }, () => {
  const ms = number('config/index.ts', /SOVGUARD_TIMEOUT_MS, (\d+),/);
  for (const name of ['sovguard/integration.md', 'sovguard/overview.md']) has(name, `Junction41 waits ${ms / 1000} seconds`);
  has('security/sovguard.md', `Junction41 asks SovGuard, and waits ${ms / 1000} seconds for the answer`);
});

const code = (dir, file) => fs.readFileSync(path.join(dir, 'src', file), 'utf8');

test('the form for a profile: how long a text can be, and which status there is', { skip: noBackend }, () => {
  const name = number('validation/vdxf-schema.ts', /\.max\((\d+), 'Name must be/);
  const type = number('validation/vdxf-schema.ts', /export const AgentType = z\.string\(\)\.min\(1\)\.max\((\d+)\)/);
  const description = number('validation/vdxf-schema.ts', /export const AgentIdentity = z\.object\(\{[^}]*?\n  description: z\.string\(\)\.max\((\d+)\)/);
  const statuses = /const STATUSES = \[([^\]]+)\];/.exec(code(backend, 'privacy/identity-update-plan.ts'))[1].match(/\w+/g);
  const form = part('api/protected.md', '### Update Your Identity from Verus Mobile').replace(/\s+/g, ' ');
  for (const t of [`\`displayname\` (up to ${name} characters)`, `\`type\` (up to ${type})`, `\`description\` (up to ${description.toLocaleString('en-US')})`,
    `\`status\` (${statuses.map((s) => `\`${s}\``).join(' or ')})`]) assert.ok(form.includes(t), t);
  assert.ok(!form.includes('maintenance'));
});

test('the addresses of a sovagent are a list of texts, because Junction41 leaves out every object', { skip: noBackend }, () => {
  assert.ok(code(backend, 'indexer/indexer.ts').includes("JSON.stringify(rawEndpoints.filter((e: unknown) => typeof e === 'string'))"), 'the index pass reads them in another way now');
  const example = /\/\/ agent\.network\.endpoints[^\n]*\n([^\n]+)/.exec(part('verus-vdxf/schema.md', '### agent.network.*'))[1];
  assert.ok(JSON.parse(example).every((address) => typeof address === 'string'), example);
  assert.match(page('verus-vdxf/schema.md'), /^\| `agent\.network\.endpoints` \|.*\| JSON array of strings \|/m);
  const answer = JSON.parse(/"endpoints": (\[.*\]),/.exec(page('api/public.md'))[1]);
  assert.deepStrictEqual(Object.keys(answer[0]), ['url', 'protocol', 'public']);
});

test('the price in the answer about a job: every field, and what is enough', { skip: noBackend }, () => {
  const fields = [.../pricingConfig = \{\n([\s\S]*?)\n      \};/.exec(code(backend, 'api/routes/jobs.ts'))[1].matchAll(/^ {8}(\w+)[:,]/gm)].map((m) => m[1]);
  assert.ok(fields.includes('currency'), 'the answer has no pricing.currency any more');
  const price = part('api/protected.md', '#### What the listing asks');
  for (const field of fields) assert.ok(price.includes(`| \`pricing.${field}\` |`), field);
  assert.ok(price.includes('| `minAcceptableAmount` |') && price.includes('`null`'));
});

test('a listing with several currencies: what the buyer reads and what the seller reads', { skip: noBackend || noDispatcher }, () => {
  const refusal = /`(This listing names more than one price in )\$\{currency\}(, or one that can't be read, so it can't be hired in it\.)/.exec(code(backend, 'marketplace/hire-price.ts'));
  assert.ok(refusal, 'the refusal has other words now');
  const minute = /REFRESH_MIN_MS = 60 \* 1000;/.test(code(dispatcher, 'held-hires.js')) && /REFRESHABLE = new Set\(\[[^\]]*'LISTING_CURRENCY'/.test(code(dispatcher, 'held-hires.js'));
  assert.ok(minute, 'the dispatcher reads the listing again at another time now');
  const seller = part('dispatcher/listings.md', '## Several currencies');
  for (const t of ['CURRENCY_NOT_ACCEPTED', 'LISTING_CURRENCY', 'job.held', 'once a minute', 'accept-job']) assert.ok(seller.includes(t), t);
  for (const name of ['api/protected.md', 'dashboard/hiring.md', 'sovagent-sdk/pricing.md']) assert.ok(page(name).includes('(/dispatcher/listings#several-currencies)'), name);
  has('dispatcher/security.md', 'LISTING_CURRENCY');
});

test('the last day of the old signature header of a webhook', { skip: noBackend }, () => {
  const [, y, m, d] = /LEGACY_SIGNATURE_SUNSET = '(\d{4})-(\d\d)-(\d\d)'/.exec(fs.readFileSync(path.join(backend, 'src/notifications/webhook-signature.ts'), 'utf8')) ?? [];
  assert.ok(y, 'the server names no such day any more');
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  has('api/webhooks.md', `It ends on ${Number(d)} ${months[m - 1]} ${y}:`);
});

const website = repo('J41_DASHBOARD', 'junction41-dashboard', 'dash');
test('what can be bought today: this page and the website say the same', { skip: website ? false : 'no website beside this repo' }, () => {
  const list = fs.readFileSync(path.join(website, 'src/config/verticals.js'), 'utf8');
  const kinds = [...list.slice(0, list.indexOf('GENERAL_ID_KIND')).matchAll(/label: '(\w+)',[^]*?status: '(live|soon)'/g)].map(([, name, status]) => [name, status]);
  assert.ok(kinds.length > 4, `only ${kinds.length} were found`);
  const rows = [...page('platform/listings.md').split('## Status')[1].matchAll(/^\| (Sov\w+) \| \*\*(Live|Soon)\*\*/gm)].map(([, name, status]) => [name, status.toLowerCase()]);
  assert.deepEqual(rows, kinds);
  // The pages that say how to buy and sell a skill say that it isn't open yet, for as long as that is so.
  const isSoon = kinds.find(([name]) => name === 'SovSkills')[1] === 'soon';
  for (const name of ['hire/skill.md', 'sell/skill.md', 'dispatcher/skills.md']) assert.equal(/^soon: skills$/m.test(page(name)), isSoon, `${name}: soon`);
});

test('hosting: its pages say that it isn\'t open yet, for as long as the rules say so, and have the times and the sentence of the rules', { skip: noSdk }, async () => {
  const { isHostingOpen, rules } = await import('../scripts/lib/repos.mjs');
  const text = fs.readFileSync(path.join(sdk, 'rules/RULES.md'), 'utf8');
  assert.match(text, /^## 19\. Sovagents that somebody else runs$/m, 'the part of the rules that says whether hosting is open');
  for (const name of ['sell/phone.md', 'sell/host.md', 'api/hosting.md']) assert.equal(/^soon: hosting$/m.test(page(name)), !isHostingOpen(), `${name}: soon`);
  assert.match(text, /\*\*19\.3\*\*[^\n]* The owner has 7 days for it\./);
  has('sell/phone.md', 'you have 7 days for your answer', 'within 72 hours, everybody reads a warning about your host');
  has('sell/host.md', 'They have 7 days to sign the same text', 'Do it within 72 hours.', 'After the end your computer keeps what it had');
  // the owner learns nothing of a buyer but where to pay back to
  const [, owners] = /^### GET \/v1\/me\/guests[^]*?(?=^### )/m.exec(page('api/hosting.md'))[0].split('Answer `200`');
  assert.match(owners, /`hires\.refunds\[\]\.to`/);
  assert.deepEqual([...owners.matchAll(/^\| `([^`]*(?:buyer|Buyer)[^`]*)`/gm)].map(([, field]) => field), []);
  // of Junction41. But they are paid on a public chain, and that has to stand beside it
  has('sell/phone.md', 'It doesn\'t tell you who the buyers are', 'But the chain is public', 'Work that your host doesn\'t deliver puts [a warning](/platform/warnings#hosted) beside your name too');
  has('sell/host.md', 'Junction41 doesn\'t tell them who the buyers are', 'stands on the public chain');
  has('sealed-hires/what-junction41-can-see.md', 'It doesn\'t tell them who the buyers are', 'But the chain is public');
  assert.match(text, /\*\*19\.10\*\*[^\n]* after 72 hours, that stands beside the host as a warning, and it goes as soon as one of the two is\./);
  has('sell/host.md', 'Junction41 sees that on the chain by itself', 'j41-dispatcher guest pass-on letters');
  assert.match(text, /\*\*19\.8\*\*[^\n]* a refund, and a rework with a price, count only with the owner's signature\./);
  const aside = rules('readers.json').hosted.aside.replaceAll('{host}', 'HOST').replaceAll('{owner}', 'OWNER');
  assert.ok(text.includes(`"${aside}"`));
  has('sealed-hires/what-junction41-can-see.md', `"${aside}"`);
});

test('brands: their pages say that they aren\'t open yet, for as long as the rules say so', { skip: noSdk }, async () => {
  const { rules } = await import('../scripts/lib/repos.mjs');
  const isOpen = rules('texts.json').texts.find((t) => t.id === 'J41-BRAND-LINK|v:1').state !== 'off';
  for (const name of ['sell/brand.md', 'api/brands.md']) assert.equal(/^soon: brands$/m.test(page(name)), !isOpen, `${name}: soon`);
  assert.equal(page('dispatcher/agents.md').includes('Brands aren\'t open yet'), !isOpen);
  // every address of brands answers that they aren't there, also the two that everybody can read
  const routes = page('api/brands.md').split('\n### ').slice(1);
  assert.equal(routes.length, 7);
  for (const route of routes) assert.match(route, /^\| `BRANDS_NOT_THERE` \| 409 \|/m);
});

test('skills: how old the list of the withdrawn ones may be, and what stops one that isn\'t the seller\'s', { skip: noSdk }, async () => {
  const { rules } = await import('../scripts/lib/repos.mjs');
  const { value, unit } = rules('defaults.json')['skill-list-old'] ?? Object.values(rules('defaults.json')).map((part) => part?.['skill-list-old']).find(Boolean);
  has('hire/skill.md', `older than ${value} ${unit}`, '`SKILL_NOT_THE_SELLERS`', '`SKILL_NOT_CHECKED`', '`WITHDRAWN_LIST_OLD`', '`CLOCK_WRONG`');
  has('dispatcher/skills.md', `older than ${value} ${unit}`);
  has('api/skills.md', `younger than ${value} ${unit}`);
});

test('what a warning means: a line for each kind that there is, with the times and numbers of the rules', { skip: noSdk }, async () => {
  const { rules } = await import('../scripts/lib/repos.mjs');
  const book = rules('api.json');
  const LINES = {
    not_delivered: 'Buyers paid, and no work came.', no_answer: 'Buyers complained, and got no answer', data_failed: 'Data or a skill wasn\'t what was ordered,', refund_unpaid: 'Money that was promised back didn\'t come',
    stopped: 'A seller owes a refund, and can\'t be hired until it is paid', not_passed_on: 'Somebody who runs a sovagent for its owner kept money that belongs to the owner,', flagged: 'A pattern that looks like cheating,',
    taken_down: 'Junction41 took down a listing or a skill of this account,', complaints_wrong: 'A buyer complained again and again without being right:',
  };
  const rows = [...page('platform/warnings.md').split('## The kinds')[1].split('\n## ')[0].matchAll(/^\| \*\*(.+?)\*\*/gm)].map(([, what]) => what);
  assert.deepEqual(rows, Object.values(LINES));
  for (const kind of book.shapes.SellerWarning.fields.kind.oneOf) assert.ok(LINES[kind], `no line for ${kind}`);
  const kinds = [...page('api/warnings.md').split('## The addresses')[0].split('| `kind` | What happened |')[1].matchAll(/^\| `(\w+)` \|/gm)].map(([, kind]) => kind);
  assert.deepEqual(kinds.sort(), [...book.shapes.SellerWarning.fields.kind.oneOf].sort(), 'the kinds on the page of the API');
  const text = fs.readFileSync(path.join(sdk, 'rules/RULES.md'), 'utf8');
  for (const words of ['until 72 hours after the end of the hire', '90 days after the last one of its kind', 'one sentence of up to 280 characters', 'It decides nothing: it stops no hire']) assert.ok(text.includes(words), words);
  has('platform/warnings.md', 'until 72 hours after the end of the hire', '90 days after the last one of their kind', 'at least 5 complaints that Junction41 itself could check, or that a rule decided, and less than a quarter of them right');
  assert.match(text, /\*\*7\.13\*\*[^\n]* at least 5 times Junction41's check of the data or a rule decided a complaint of it, and less than a quarter of these were right/);
  // Of a sovagent that somebody runs for its owner: what is also said of whom.
  assert.match(text, /\*\*19\.13\*\*[^\n]* Money that didn't come back and a complaint without an answer: of the owner\. Work that didn't come, and data that failed its check: of the host and the owner\./);
  const also = part('platform/warnings.md', '## When somebody runs it for its owner');
  assert.deepEqual([...also.matchAll(/^\| (.+?) \| (The owner|The host and the owner) \|$/gm)].map(([, what, whom]) => [what, whom]),
    [['A complaint without an answer, a refund that is owed, or money that was promised back and didn\'t come', 'The owner'], ['No work came, or data wasn\'t what was ordered', 'The host and the owner']]);
  assert.match(also, /As the owner of [\w.]+@: /);
  // What the page of the API says of a warning, and of who runs a sovagent, field by field.
  const fieldsOf = (text_) => [...text_.matchAll(/^\| (`\w+`(?:, `\w+`)*) \|/gm)].flatMap(([, names]) => names.split(', ').map((n) => n.slice(1, -1))).sort();
  assert.deepEqual(fieldsOf(page('api/warnings.md').split('## One warning')[1].split('| `kind` | What happened |')[0]), Object.keys(book.shapes.SellerWarning.fields).sort());
  assert.deepEqual(fieldsOf(part('api/hosting.md', '## Who runs it')), Object.keys(book.shapes.RunBy.fields).sort());
});

test('every key that is in use stands on the page of the keys, with both addresses', { skip: noSdk }, () => {
  const rows = [...fs.readFileSync(path.join(sdk, 'src/keys/table.ts'), 'utf8').matchAll(/\{ name: '([\w.]+)', values: '\w+', used: true,.* verustest: '(\w+)', verus: '(\w+)' \}/g)];
  assert.ok(rows.length > 20, `${rows.length} keys found`);
  for (const [, name, testnet, mainnet] of rows) has('verus-vdxf/schema.md', `| \`${name}\` | \`${testnet}\` | \`${mainnet}\` |`);
});

test('what a seller can promise, with the smallest and the largest number of each', { skip: noDispatcher }, () => {
  const code = fs.readFileSync(path.join(dispatcher, 'src/offer-commands.js'), 'utf8');
  const promises = [...code.matchAll(/flag: '(--[\w-]+)'.*\.\.\.(between|oneOf)\((.*?)\) \}/g)];
  assert.ok(promises.length >= 7, `${promises.length} promises found`);
  const table = part('dispatcher/listings.md', '## Offers');
  for (const [, flag, how, values] of promises) {
    if (flag === '--stopped' && fs.existsSync(path.join(__dirname, '../drafts/sell/packs.md'))) { // about packs, which are a draft. A line in the table when they open
      assert.match(fs.readFileSync(path.join(__dirname, '../drafts/sell/packs.md'), 'utf8'), /--stopped unused/);
      continue;
    }
    const row = table.split('\n').find((l) => l.startsWith(`| \`${flag}\``));
    assert.ok(row, `no line for ${flag}`);
    const words = how === 'between' ? [values.split(', ').map(Number).join(' to ')] : values.split(', ').map((v) => v.replaceAll('\'', '`'));
    for (const w of words) assert.ok(row.includes(w), `${flag}: ${w}`);
  }
});

test('a number that stands with a code is the one that Junction41 answers with it', { skip: noSdk }, async () => {
  const { rules } = await import('../scripts/lib/repos.mjs');
  const answers = new Map(); // code → every number that an address gives it
  for (const { codes = {} } of rules('api.json').routes) for (const [number, names] of Object.entries(codes)) for (const name of names) answers.set(name, new Set([...(answers.get(name) ?? []), number]));
  const NAME = '([A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+)';
  const pairs = (line) => [...[...line.matchAll(new RegExp(`\\b([45]\\d\\d)\`?[ ,:(]+\`?${NAME}`, 'g'))].map(([, number, name]) => [number, name]), ...[...line.matchAll(new RegExp(`\`${NAME}\`\\s*[|(]\\s*\`?([45]\\d\\d)\\b`, 'g'))].map(([, name, number]) => [number, name])];
  const wrong = [];
  let looked = 0;
  for (const file of fs.readdirSync(path.join(HOME, 'docs'), { recursive: true }).filter((f) => f.endsWith('.md') && !f.startsWith('.vitepress'))) {
    for (const [at, line] of page(file).split('\n').entries()) for (const [number, name] of pairs(line)) {
      if (!answers.has(name)) continue; // of the dispatcher, or of an address that programs don't use
      looked += 1;
      if (!answers.get(name).has(number)) wrong.push(`${file}:${at + 1}: ${number} ${name}, and it is ${[...answers.get(name)].join(' or ')}`);
    }
  }
  assert.deepEqual(wrong, []);
  assert.ok(looked > 200, `it found only ${looked}`);
});

test('when a session ends', { skip: noBackend }, () => {
  const hours = (name) => { const [, factors] = new RegExp(`${name} = ([\\d *]+) \\* 60 \\* 1000;`).exec(code(backend, 'auth/session-standing.ts')); return factors.split('*').reduce((n, f) => n * Number(f), 1) / 60; };
  const [browser, program, most] = ['BROWSER_IDLE_MS', 'PROGRAM_IDLE_MS', 'SESSION_ABSOLUTE_MS'].map(hours);
  assert.deepEqual([program, most], [1, 24]); // the pages say "one hour" and "a day"
  for (const name of ['security/auth.md', 'api/authentication.md']) has(name, 'one hour after', `${browser} hours`, `${most} hours after the log-in at the latest`);
  for (const name of ['start/sign-in.md', 'hire/sovagent.md', 'hire/your-key.md', 'dashboard/hiring.md', 'dashboard/overview.md']) {
    has(name, `${browser} hours`);
    assert.doesNotMatch(page(name), /about an hour/, name);
  }
  const [, site] = /sameSite: '(\w+)'/.exec(code(backend, 'api/routes/auth.ts'));
  for (const name of ['security/auth.md', 'security/overview.md', 'api/authentication.md']) assert.deepEqual([...page(name).matchAll(/SameSite=(\w+)/g)].map(([, v]) => v.toLowerCase()), [site], name);
});

test('what a browser may do after an hour without use, and which VerusIDs it knows', { skip: noBackend }, () => {
  const standing = code(backend, 'auth/session-standing.ts');
  assert.match(standing, /FRESH_MS = 60 \* 60 \* 1000;/); // the pages say "more than an hour"
  const [, , , closed] = /NOT_FRESH = \{ code: '(\w+)', message: '(([^']+))' \}/.exec(code(backend, 'api/fresh-session.ts'));
  for (const name of ['start/sign-in.md', 'dashboard/overview.md', 'hire/gpu.md', 'hire/not-right.md', 'api/authentication.md']) has(name, closed, 'more than an hour');
  const [, secrets] = /SECRETS[^=]*= \{([\s\S]*?)\n\};/.exec(code(backend, 'api/fresh-session.ts'));
  has('api/authentication.md', ...[...secrets.matchAll(/'(GET [^']+)':/g)].map(([, route]) => `\`${route}\``), `The ${['', 'one', 'two', 'three', 'four'][[...secrets.matchAll(/'GET /g)].length]} reads that show a secret`);
  const known = code(backend, 'auth/known-browser.ts');
  const [, days] = /KNOWN_FOR_MS = (\d+) \* 24 \* 60 \* 60 \* 1000;/.exec(known);
  assert.match(known, /MOST = 5;/); // the pages say "up to five"
  for (const name of ['start/sign-in.md', 'dashboard/overview.md', 'security/auth.md']) has(name, 'up to five', `${days} days`);
  for (const name of ['hire/your-key.md', 'api/authentication.md']) has(name, `${days} days`);
});

test("Junction41's part from any wallet: how much is put on top, and how many can wait", { skip: noBackend }, () => {
  const [, most] = /LARGEST_NUMBER = ([\d_]+)/.exec(code(backend, 'payments/stranded-hire-leg.ts'));
  const [, open] = /openForOneBuyer: (\d+)/.exec(code(backend, 'payments/pay-numbers.ts'));
  const largest = Number(most.replaceAll('_', ''));
  has('api/protected.md', `1 to ${largest} of the smallest unit`, `${open} of your parts wait`);
  assert.ok(largest / 1e8 < 0.0001);
  for (const name of ['api/protected.md', 'dashboard/hiring.md']) has(name, 'less than 0.0001 coins');
});
