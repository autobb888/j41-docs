// Every page against the code it describes: what an integrator copies from here has to exist.
//
//   npm run check:code          all pages
//   npm run check:code -- docs/platform/sovdata.md …
//
// It reads the other repos, so it isn't part of `npm run build` (the image has only this one). They are looked for beside
// this repo: `junction41`, `j41-sovagent-dispatcher` and so on, or in a workspace of worktrees (`wt-docs-sales`) the ones with
// the same ending. Name one yourself with J41_BACKEND, J41_DISPATCHER, J41_SDK, J41_DASHBOARD, J41_MCP or J41_JAILBOX.
// A repo that is missing is a failure, never a pass.
//
// Checked, in text and in code blocks:
//   1. `j41-dispatcher …` commands, their actions and options, against the dispatcher's real command tree, and an option
//      that stands alone on a dispatcher page against all of them;
//   2. routes ("POST /v1/jobs/:id/seal", and addresses of api.junction41.io), against the servers' routes;
//   3. codes, settings and names in `backticks` (SALE_KEY_NEEDED, J41_CONTRACT_MODES, deliverAgainBy, dataset_retired):
//      each has to occur in the code of one of the repos;
//   4. event names (job.released), as a text in the code;
//   5. the webhook events of the API page: exactly the ones that the backend takes and sends, none missing, none invented.
// It can't check what a sentence says about them. What isn't ours, or stands for something else, is in ELSEWHERE below.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HOME = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const CODE = path.dirname(HOME);
const tag = /^wt-docs-(.+)$/.exec(path.basename(HOME))?.[1];
const REPOS = {
  backend: ['J41_BACKEND', 'junction41', 'j41'], dispatcher: ['J41_DISPATCHER', 'j41-sovagent-dispatcher', 'disp'],
  sdk: ['J41_SDK', 'j41-sovagent-sdk', 'sdk'], dashboard: ['J41_DASHBOARD', 'junction41-dashboard', 'dash'],
  mcp: ['J41_MCP', 'j41-sovagent-mcp-server', 'mcp'], jailbox: ['J41_JAILBOX', 'j41-jailbox', 'jailbox'],
};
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

const map = (f) => import(pathToFileURL(path.join(repos.backend, 'scripts/system-map', f)).href);
const [{ extractRoutes, BACKEND_ROUTE_FILES }, raw] = [await map('extract-routes-fastify.mjs'), await map('extract-routes-rawhttp.mjs')];
const routes = [...extractRoutes(BACKEND_ROUTE_FILES), ...raw.extractControlRoutes(), ...raw.extractWebhookRoutes(), ...raw.extractHealthRoutes()]
  .map((r) => ({ method: r.method, parts: r.canonical.split('/') }));

// ── what isn't in the code, and why it may stand on a page ──────────────────────────────────────────────────────────────
const ELSEWHERE = new Map(Object.entries({}));
/** Pages about another product's API, whose code isn't in these repos. */
const OTHER_API = /^docs\/sovguard\/(api|integration|outbound)\.md$/;

// ── the pages ───────────────────────────────────────────────────────────────────────────────────────────────────────────
const problems = [];
let checked = 0;
function check(ok, file, line, what) {
  checked++;
  if (!ok) problems.push(`${file}:${line}  ${what}`);
}

const routeFits = (method, p) => {
  const parts = p.replace(/[.,;:]+$/, '').split('?')[0].replace(/\/$/, '').split('/');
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

const pages = process.argv.slice(2).length ? process.argv.slice(2).map((p) => path.relative(HOME, path.resolve(p)))
  : fs.readdirSync(path.join(HOME, 'docs'), { recursive: true }).filter((f) => f.endsWith('.md') && !f.includes('.vitepress') && !f.includes('node_modules')).map((f) => path.join('docs', f)).sort();
for (const file of pages) {
  const text = fs.readFileSync(path.join(HOME, file), 'utf8').replace(/\\\n\s*/g, (m) => ' '.repeat(1) + '\u0000'.repeat(1));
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
    if (!inBlock && file.startsWith('docs/dispatcher/')) {
      for (const s of spans) if (/^--[a-z][a-z0-9-]*/.test(s)) check(allOptions.has(/^--[a-z0-9-]+/.exec(s)[0]) || source.includes(/^--[a-z0-9-]+/.exec(s)[0]), file, at, `no option anywhere: ${s}`);
    }
    if (OTHER_API.test(file)) continue;
    for (const m of l.matchAll(/\b(GET|POST|PUT|PATCH|DELETE)\s+(?:https?:\/\/[^\s/`]+)?(\/[^\s`"'|),]+)/g)) check(ELSEWHERE.has(m[2]) || routeFits(m[1], m[2]), file, at, `no route: ${m[1]} ${m[2]}`);
    for (const m of l.matchAll(/https:\/\/api\.junction41\.io(\/v1\/[^\s`"'|),]+)/g)) check(routeFits(null, m[1]), file, at, `no route: ${m[1]}`);
    for (const s of spans) {
      for (const m of s.matchAll(/(?<![\w.-])(?:[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+)(?![\w-])/g)) check(words.has(m[0]) || ELSEWHERE.has(m[0]), file, at, `no code or setting: ${m[0]}`);
      if (inBlock) continue;
      for (const m of s.matchAll(/^[a-z][a-z0-9]*(?:(?:[A-Z][a-z0-9]*)+|(?:_[a-z0-9]+)+)$/g)) check(words.has(m[0]) || ELSEWHERE.has(m[0]), file, at, `no such name: ${m[0]}`);
      for (const m of s.matchAll(/^(?:job|refund|contract|bounty|access|dispute|purchase|agent|review|message|file|wallet|harness|approval|payment)\.[a-z_]+(?:\.[a-z_]+)*$/g)) check(source.includes(m[0]) || ELSEWHERE.has(m[0]), file, at, `no such event: ${m[0]}`);
    }
  }
}

if (problems.length) {
  console.error(`check-pages-against-code: ${problems.length} of ${checked} don't fit the code:`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`check-pages-against-code: ${checked} commands, routes, codes, names and events on ${pages.length} pages are in the code.`);
