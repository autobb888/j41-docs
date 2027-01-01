// Every page against the code it describes: what an integrator copies from here has to exist.
//
//   npm run check:code          all pages
//   npm run check:code -- docs/platform/sovdata.md …
//   npm run check:code:public   without the server's repo, which isn't public: 1, 2, 6, 7 and 8 of the list below, and the answers of 3 with a number
//
// It reads the other repos, so it isn't part of `npm run build` (the image has only this one). They are looked for beside
// this repo: `junction41`, `j41-sovagent-dispatcher` and so on, or in a workspace of worktrees (`wt-docs-sales`) the ones with
// the same ending. Name one yourself with J41_BACKEND, J41_DISPATCHER, J41_SDK, J41_DASHBOARD, J41_MCP or J41_JAILBOX.
// A repo that is missing is a failure, never a pass.
//
// Checked, in text and in code blocks:
//   1. `j41-dispatcher …` commands, their actions and options, against the dispatcher's real command tree, and an option
//      that stands alone on a dispatcher page against all of them;
//   2. routes ("POST /v1/jobs/:id/seal", and addresses of api.junction41.io), against the servers' routes: in public those of rules/api.json in the SDK,
//      which has every one that a program or a phone uses, and those of the dispatcher;
//   3. codes, settings and names in `backticks` (SALE_KEY_NEEDED, J41_CONTRACT_MODES, deliverAgainBy, dataset_retired):
//      each has to occur in the code of one of the repos;
//   4. event names (job.released), as a text in the code;
//   5. the webhook events of docs/api/webhooks.md: exactly the ones that the backend takes and sends, none missing, none invented;
//   6. every tool of the MCP server is on docs/mcp-server/tools.md, and those that are gone under "Tools that are gone";
//   7. what an example imports from the SDK, against the SDK;
//   8. files under ~/.j41 and in the dispatcher's folder trees, by name.
// It can't check what a sentence says about them. What isn't ours, or stands for something else, is in ELSEWHERE below. What is
// known to be wrong and not corrected yet is in NOT_YET: it is printed each time, and a line there that fits again is a failure.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HOME = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const PAGES = process.env.J41_DOCS ?? HOME; // the test's own pages
const CODE = path.dirname(HOME);
const tag = /^wt-docs-(.+)$/.exec(path.basename(HOME))?.[1];
const REPOS = {
  backend: ['J41_BACKEND', 'junction41', 'j41'], dispatcher: ['J41_DISPATCHER', 'j41-sovagent-dispatcher', 'disp'],
  sdk: ['J41_SDK', 'j41-sovagent-sdk', 'sdk'], dashboard: ['J41_DASHBOARD', 'junction41-dashboard', 'dash'],
  mcp: ['J41_MCP', 'j41-sovagent-mcp-server', 'mcp'], jailbox: ['J41_JAILBOX', 'j41-jailbox', 'jailbox'],
};
const isPublic = process.argv.includes('--public');
if (isPublic) delete REPOS.backend;
const repos = Object.fromEntries(Object.entries(REPOS).map(([name, [env, dir, short]]) => {
  const all = [process.env[env], tag && path.join(CODE, `wt-${short}-${tag}`), path.join(CODE, dir)].filter(Boolean);
  const found = all.find((d) => fs.existsSync(path.join(d, 'src')));
  if (!found) { console.error(`check-pages-against-code: no ${name} at ${all.join(' or ')} (set ${env})`); process.exit(1); }
  return [name, found];
}));

// ── what the code has ───────────────────────────────────────────────────────────────────────────────────────────────────
const SKIP = new Set(['node_modules', 'dist', 'build', '.git', 'test', 'tests', 'vendor', 'audit', 'superpowers']);
function* filesOf(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* filesOf(p);
    else if (/\.(ts|tsx|js|jsx|mjs|cjs|json|toml|yml|yaml|sh|example)$/.test(e.name) && !/lock/.test(e.name)) yield p;
  }
}
let source = '';
for (const dir of Object.values(repos)) for (const f of filesOf(dir)) source += `${fs.readFileSync(f, 'utf8')}\n`;
const words = new Set(source.match(/[A-Za-z_$][\w$]*/g));
let sdk = '';
for (const f of filesOf(path.join(repos.sdk, 'src'))) sdk += `${fs.readFileSync(f, 'utf8')}\n`;

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'j41-docs-'));
let tree;
try {
  // The dispatcher gives its commander program to its tests. A home of its own: it must never see the real ~/.j41.
  const dump = `const {program}=require(${JSON.stringify(path.join(repos.dispatcher, 'src/cli.js'))});
    const d=(c)=>({name:c.name(),action:c.registeredArguments.some((a)=>a.name()==='action'),options:c.options.flatMap((o)=>[o.long,o.short].filter(Boolean)),commands:c.commands.map(d)});
    require('fs').writeFileSync(${JSON.stringify(path.join(scratch, 'tree.json'))},JSON.stringify(d(program)));process.exit(0)`;
  execFileSync(process.execPath, ['-e', dump], { env: { PATH: process.env.PATH, HOME: scratch, NODE_ENV: 'test' }, cwd: scratch, stdio: ['ignore', 'ignore', 'inherit'] });
  tree = JSON.parse(fs.readFileSync(path.join(scratch, 'tree.json'), 'utf8'));
} finally {
  fs.rmSync(scratch, { recursive: true, force: true });
}
const allOptions = new Set((function every(c) { return [...c.options, ...c.commands.flatMap(every)]; })(tree));

// The map reads the repos that are named here, and not those that it would find by itself.
for (const [name, dir] of Object.entries(repos)) process.env[`SYSTEM_MAP_${name.toUpperCase()}`] = dir;
const map = (f) => import(pathToFileURL(path.join(repos.backend, 'scripts/system-map', f)).href);
const routesOf = async () => {
  const [{ extractRoutes, BACKEND_ROUTE_FILES }, raw] = [await map('extract-routes-fastify.mjs'), await map('extract-routes-rawhttp.mjs')];
  return [...extractRoutes(BACKEND_ROUTE_FILES), ...raw.extractControlRoutes(), ...raw.extractWebhookRoutes(), ...raw.extractHealthRoutes()]
    .map((r) => ({ method: r.method, parts: r.canonical.split('/') }));
};
/** What the rulebook says that Junction41 has for programs and phones: public, and made from the server's own routes. */
const inRules = (JSON.parse(fs.readFileSync(path.join(repos.sdk, 'rules/api.json'), 'utf8'))).routes.map((r) => ({ method: r.method, parts: r.path.split('/').map((x) => (x.startsWith(':') ? '{p}' : x)) }));
/** The dispatcher's own server on this computer: `method: 'GET', path: '/v1/owner/spend'`. */
const onThisComputer = [...filesOf(path.join(repos.dispatcher, 'src'))].flatMap((f) => [...fs.readFileSync(f, 'utf8').matchAll(/method: '([A-Z]+)', path: '(\/v1\/[^']+)'/g)])
  .map(([, method, p]) => ({ method, parts: p.split('/').map((x) => (x.startsWith(':') ? '{p}' : x)) }));
const routes = [...(isPublic ? inRules : await routesOf()), ...onThisComputer];
// The dispatcher's doors for datasets, which the extractor doesn't see: they have to be in its server, as they stand here.
const door = fs.readFileSync(path.join(repos.dispatcher, 'src/webhook-server.js'), 'utf8');
for (const [method, route, inCode] of [
  ['GET', '/j41/datasets/orchard-apples.json', "req.method === 'GET' && datasetPath === '/j41/datasets/orchard-apples.json'"],
  ['POST', '/j41/datasets/open', "req.method === 'POST' && datasetPath === '/j41/datasets/open'"],
  ['GET', '/j41/datasets/{p}/{p}', "req.method === 'GET' ? DATASET_AGENT_ROUTE.exec(datasetPath)"],
  ['POST', '/j41/datasets/{p}/{p}/price', "req.method === 'POST' && /^\\/j41\\/datasets\\/(i[1-9A-HJ-NP-Za-km-z]{25,40})\\/([^/]+)\\/price$/"],
  ['POST', '/j41/datasets/{p}/question', "req.method === 'POST' && /^\\/j41\\/datasets\\/(i[1-9A-HJ-NP-Za-km-z]{25,40})\\/question$/"],
]) {
  if (!door.includes(inCode)) { console.error(`check-pages-against-code: ${method} ${route} isn't in the dispatcher's webhook-server.js any more`); process.exit(1); }
  if (!routes.some((r) => r.method === method && r.parts.join('/') === route)) routes.push({ method, parts: route.split('/') });
}

// ── what isn't in the code, and why it may stand on a page ──────────────────────────────────────────────────────────────
const ELSEWHERE = new Map(Object.entries({
  'a placeholder in an example': ['ERROR_CODE', 'iJhCezBExJHvtyH3fGhNnt2NhU4Ztkf2S4', 'CANARY_TOKEN_XYZ', 'id_rsa'],
  'a variable of the script on that page': ['RETENTION_DAYS', 'BACKUP_SIZE', 'SECRETS_DIR'],
  'Linux capabilities and system calls': ['CAP_SYS_ADMIN', 'CAP_NET_RAW', 'CAP_DAC_OVERRIDE', 'CAP_CHOWN', 'CAP_NET_ADMIN', 'CAP_SYS_PTRACE', 'CAP_SYS_MODULE', 'exit_group', 'clock_gettime', 'kexec_load'],
  'the Verus node': ['REMOVE_ONE_KEYVALUE', 'REMOVE_ALL_KEYVALUE', 'REMOVE_ALL_KEY', 'ACTION_CLEAR_MAP'],
  'SovGuard, a service of its own whose code is not in these repos': ['BLOCK_THRESHOLD', 'SUSPICIOUS_THRESHOLD', 'OUTBOUND_HOLD_THRESHOLD', 'OUTBOUND_WARN_THRESHOLD',
    'FILE_REJECT_THRESHOLD', 'SOVGUARD_PREFIX', 'POST /v1/scan', 'POST /v1/scan/output', 'POST /v1/scan/file', 'POST /v1/scan/file/content', 'POST /v1/wrap'],
  'named on the page as reserved, and not sent': ['DEPRECATED_FORMAT'],
}).flatMap(([why, names]) => names.map((n) => [n, why])));
/** In public: what only the server's repo shows, and no program needs. */
if (isPublic) for (const n of ['GET /metrics', 'GET /j41/health', '410 CONTEST_RETIRED', '410 PENALTY_RETIRED']) ELSEWHERE.set(n, 'the server\'s own');
/** The webhook events that the extractor of the backend doesn't see: [event, file, a text that has to be in it]. */
const SENT_TOO = [
  ['job.session_ending', 'src/worker/session-clock.ts', "'job.session_ending'"],
  ['job.payment.late', 'src/worker/payment-watch-sweep.ts', "'job.payment.late'"], ['job.payment.mined', 'src/worker/payment-watch-sweep.ts', "'job.payment.mined'"],
  ['job.payment.expired', 'src/worker/payment-watch-sweep.ts', "'job.payment.expired'"], ['job.payment.conflicted', 'src/worker/payment-watch-sweep.ts', "'job.payment.conflicted'"],
  ['workspace.connected', 'src/chat/workspace-relay.ts', "'workspace.connected'"], ['workspace.reconnected', 'src/chat/workspace-relay.ts', "'workspace.reconnected'"],
];
/** Events of what is built and still switched off: they come onto the webhook page on the day on which it opens. */
const NOT_OPEN = /^(order|guest)\./;
/** Pages known to be wrong and not corrected yet. Empty: keep it so. A page in here that fits is a failure too. */
const NOT_YET = new Set([]);
/** Pages about another product's API, whose code isn't in these repos. */
const OTHER_API = /^docs\/sovguard\/(api|integration|outbound)\.md$/;

// ── the pages ───────────────────────────────────────────────────────────────────────────────────────────────────────────
const problems = [];
let checked = 0;
function check(ok, file, line, what) {
  checked++;
  if (!ok) problems.push(`${file}:${line}  ${what}`);
  return !ok;
}

const routeFits = (method, p) => {
  const parts = p.split('?')[0].replace(/[.,;:>─▶]+$/, '').replace(/\/$/, '').split('/');
  return routes.some((r) => (!method || r.method === method || r.method === 'ALL') && r.parts.length === parts.length
    && r.parts.every((x, i) => x === parts[i] || x.includes('{p}') || /^[:<{$]/.test(parts[i]) && x === '{p}'));
};

function command(text, file, line) {
  const tokens = text.split(/\s+/).filter(Boolean);
  let c = tree;
  const names = [];
  let i = 0;
  for (; i < tokens.length; i++) {
    const next = c.commands.find((x) => x.name === tokens[i]);
    if (!next) break;
    c = next; names.push(next.name);
  }
  const word = tokens[i];
  if (c === tree) {
    if (word && /^[a-z][a-z-]+$/.test(word)) check(false, file, line, `no command: j41-dispatcher ${word}`);
  } else if (c.action && word && /^[a-z][a-z-]+$/.test(word)) {
    check(new RegExp(`['"\`]${word}['"\`]`).test(source), file, line, `no action: ${names.join(' ')} ${word}`);
  }
  for (const t of tokens) {
    const o = /^\[?(--[a-z][a-z0-9-]*)/.exec(t)?.[1];
    if (o) check(c.options.includes(o) || tree.options.includes(o) || ['--help', '--version'].includes(o), file, line, `no option: ${names.join(' ')} ${o}`);
  }
}

const named = process.argv.slice(2).filter((a) => a !== '--public');
const pages = named.length ? named.map((p) => path.relative(PAGES, path.resolve(PAGES, p)))
  : ['docs', 'drafts'].filter((dir) => fs.existsSync(path.join(PAGES, dir)))
    .flatMap((dir) => fs.readdirSync(path.join(PAGES, dir), { recursive: true }).filter((f) => f.endsWith('.md') && !f.includes('.vitepress') && !f.includes('node_modules')).map((f) => path.join(dir, f)).sort());
for (const file of pages) {
  const text = fs.readFileSync(path.join(PAGES, file), 'utf8').replace(/\\\n\s*/g, (m) => ' '.repeat(1) + '\u0000'.repeat(1));
  let inBlock = false;
  let line = 0;
  for (const rawLine of text.split('\n')) {
    line++;
    const l = rawLine.replaceAll('\u0000', ' ');
    const at = line;
    line += rawLine.split('\u0000').length - 1;
    if (/^\s*(```|~~~)/.test(l)) { inBlock = !inBlock; continue; }
    const spans = inBlock ? [l.replace(/\s#.*$/, '')] : [...l.matchAll(/(`+)(.+?)\1/g)].map((m) => m[2]);
    for (const s of spans) for (const m of s.matchAll(/(?:^|[\s(])(?:npx )?j41-dispatcher ([^#|;&)]*)/g)) command(m[1], file, at);
    for (const s of spans) if (/(?:^|[\s(])j41-dispatch\s/.test(s)) check(false, file, at, 'no such program: j41-dispatch (it is j41-dispatcher)');
    if (!inBlock && file.startsWith('docs/dispatcher/')) {
      for (const s of spans) if (/^--[a-z][a-z0-9-]*/.test(s)) check(allOptions.has(/^--[a-z0-9-]+/.exec(s)[0]) || source.includes(/^--[a-z0-9-]+/.exec(s)[0]), file, at, `no option anywhere: ${s}`);
    }
    if (OTHER_API.test(file)) continue;
    for (const m of l.matchAll(/(?:~\/\.j41\/[^\s`"',;)]*\/?|^[│├└─\s]*[├└]── )([\w-]*\.(?:json|jsonl|toml|sock|token|key|log))\b/g)) if (file.startsWith('docs/dispatcher/') || l.includes('~/.j41/')) check(source.includes(m[1]), file, at, `no such file: ${m[1]}`);
    for (const m of l.matchAll(/\b(GET|POST|PUT|PATCH|DELETE)\s+(?:https?:\/\/[^\s/`]+)?(\/[^\s`"'|),\]]+)/g)) check(ELSEWHERE.has(`${m[1]} ${m[2]}`) || routeFits(m[1], m[2]), file, at, `no route: ${m[1]} ${m[2]}`);
    for (const m of l.matchAll(/https:\/\/api\.junction41\.io(\/v1\/[^\s`"'|),]+)/g)) check(routeFits(null, m[1]), file, at, `no route: ${m[1]}`);
    for (const s of spans) {
      const taken = inBlock && /import (?:type )?\{([^}]*)\} from ['"]@junction41\/sovagent-sdk/.exec(s)?.[1];
      if (taken) for (const n of taken.split(',').map((x) => x.trim().replace(/^type |\s+as .*$/g, '')).filter(Boolean)) check(new RegExp(`export [^;]*\\b${n}\\b`).test(sdk), file, at, `not in the SDK: ${n}`);
      if (isPublic) { // a setting or a name can be one of the server alone, but what it answers stands in rules/api.json
        for (const m of s.matchAll(/^[45]\d\d ([A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+)$/g)) check(words.has(m[1]) || ELSEWHERE.has(m[0]), file, at, `no answer: ${m[0]}`);
        continue;
      }
      for (const m of s.matchAll(/(?<![\w.-])(?:[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+)(?![\w-])/g)) check(words.has(m[0]) || ELSEWHERE.has(m[0]), file, at, `no code or setting: ${m[0]}`);
      if (inBlock) continue;
      for (const m of s.matchAll(/^[a-z][a-z0-9]*(?:(?:[A-Z][a-z0-9]*)+|(?:_[a-z0-9]+)+)$/g)) check(words.has(m[0]) || ELSEWHERE.has(m[0]), file, at, `no such name: ${m[0]}`);
      for (const m of s.matchAll(/^(?:job|refund|contract|bounty|access|dispute|purchase|agent|review|message|file|wallet|harness|approval|payment)\.[a-z_]+(?:\.[a-z_]+)*$/g)) check(source.includes(m[0]) || ELSEWHERE.has(m[0]), file, at, `no such event: ${m[0]}`);
    }
  }
}

// ── a page that has to have all of something ────────────────────────────────────────────────────────────────────────────
const same = (page, what, stands, has) => {
  for (const x of has) check(stands.has(x), page, 0, `${what} missing: ${x}`);
  for (const x of stands) check(has.has(x), page, 0, `${what} that isn't: ${x}`);
};
const HOOKS = 'docs/api/webhooks.md';
if (!isPublic && pages.includes(HOOKS)) {
  const { extractEvents } = await map('extract-events.mjs');
  const files = [...filesOf(path.join(repos.backend, 'src'))].filter((f) => f.endsWith('.ts'));
  const backend = (f) => fs.readFileSync(path.join(repos.backend, f), 'utf8');
  const sent = new Set(extractEvents(files, 'junction41').filter((e) => e.channel === 'webhook' && e.direction === 'emit').map((e) => e.name));
  for (const [event, f, has] of SENT_TOO) check(backend(f).includes(has), HOOKS, 0, `${event} isn't in ${f} any more`) || sent.add(event);
  const valid = new Set([.../VALID_EVENTS[^=]*= \[([\s\S]*?)\]/.exec(backend('src/api/routes/webhooks.ts'))[1].replace(/\/\/.*$/gm, '').matchAll(/'([a-z_.]+)'/g)].map((m) => m[1]));
  const text = fs.readFileSync(path.join(PAGES, HOOKS), 'utf8');
  const part = (from, to) => text.slice(text.indexOf(from), to ? text.indexOf(to) : undefined);
  const names = (s) => new Set([...s.matchAll(/`((?:job|review|message|file|workspace|bounty|wanted|order|guest|inbox|proxy|contract|access|agent|payment)\.[a-z_.]+)`/g)].map((m) => m[1]));
  const rows = (s) => names(s.split('\n').filter((l) => l.startsWith('| `')).map((l) => l.split('|')[1]).join('\n'));
  const open = (events) => new Set([...events].filter((e) => !NOT_OPEN.test(e)));
  same(HOOKS, 'an event that is sent', new Set([...rows(part('## Events', '{#never-sent}')), ...names(part('### Contracts', '{#never-sent}'))]), open(sent));
  for (const e of sent) check(valid.has(e), 'src/api/routes/webhooks.ts', 0, `${e} is sent, but can't be named in a subscription`);
  same(HOOKS, 'an event that is never sent', names(part('{#never-sent}', '\n\nFor a new dispute')), open([...valid].filter((e) => !sent.has(e))));
}
const TOOLS = 'docs/mcp-server/tools.md';
if (pages.includes(TOOLS)) {
  const has = new Set(['tools', 'door'].flatMap((d) => [...filesOf(path.join(repos.mcp, 'src', d))]).flatMap((f) => [...fs.readFileSync(f, 'utf8').matchAll(/(?:^\s+|\btool\()'((?:j41|gateway)_[a-z_]+)',/gm)].map((m) => m[1])));
  const text = fs.readFileSync(path.join(PAGES, TOOLS), 'utf8');
  const [gone = ''] = /^### [^\n]*\{#gone\}\n[\s\S]*?(?=^##)/m.exec(text) ?? [];
  same(TOOLS, 'a tool', new Set([...text.replace(gone, '').matchAll(/^\| `([a-z0-9_]+)` \|/gm)].map((m) => m[1])), has);
  const list = path.join(repos.mcp, 'src/tools/gone.ts');
  if (fs.existsSync(list)) same(TOOLS, 'a tool that is gone', new Set([...gone.matchAll(/`(j41_[a-z_]+)`/g)].map((m) => m[1])), new Set([...fs.readFileSync(list, 'utf8').matchAll(/\b(j41_[a-z_]+): /g)].map((m) => m[1])));
}
const known = problems.filter((p) => NOT_YET.has(p.split(':')[0]));
for (const page of NOT_YET) if (pages.includes(page) && !known.some((p) => p.startsWith(`${page}:`))) problems.push(`${page}:0  fits the code now: take it out of NOT_YET`);
if (known.length) console.warn(`check-pages-against-code: ${known.length} known to be wrong on ${NOT_YET.size} pages that aren't corrected yet (NOT_YET):\n${known.map((p) => `  - ${p}`).join('\n')}`);
problems.splice(0, problems.length, ...problems.filter((p) => !known.includes(p)));

if (problems.length) {
  console.error(`check-pages-against-code: ${problems.length} of ${checked} don't fit the code:`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(isPublic ? `check-pages-against-code: ${checked} commands, options, routes, answers, tools, files and names of the SDK on ${pages.length} pages are in the public code (${Object.keys(repos).join(', ')}).`
  : `check-pages-against-code: ${checked} commands, routes, codes, names and events on ${pages.length} pages are in the code.`);
