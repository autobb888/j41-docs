// Check for every copy-paste signing command in the docs (J41 authenticity follow-ups, Task 2), chained into
// `npm run build`. A double-quoted message is not literal: bash and zsh still expand $, a backtick and \, and bash
// history eats !, so the signed bytes would differ from the server's message. The docs use single quotes, with an
// embedded ' written as '\''.
//   1. No markdown page shows `signmessage "…"` (or the JSON-escaped `signmessage \"…\"`).
//   2. Every `signmessage` example in a code block parses, in a real bash, into exactly a signer and a message.
//   3. The quoting example in docs/security/auth.md round-trips through bash (and POSIX sh) to the message it states.
// shellQuote below is the docs' copy of the rule the backend (src/utils/shell-quote.ts) and dashboard
// (src/utils/shellQuote.js) apply; the hostile cases cover $, backtick, \, !, ', ", a newline and non-ASCII text.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DOCS = fileURLToPath(new URL('../docs/', import.meta.url));
const problems = [];
const fail = (m) => problems.push(m);

export function shellQuote(value) {
  return `'${String(value).replace(/'/g, `'\\''`)}'`;
}

const ENV = { PATH: process.env.PATH || '/usr/bin:/bin', HOME: '/nonexistent' };
/** The arguments a real shell hands to `signmessage` for this line. */
function argvOf(line, shell = 'bash') {
  const cmd = line.replace(/^\s*(?:\.\/)?verus\s+(?:-testnet\s+)?/, '').replace(/^\s*run\s+/, '');
  const out = execFileSync(shell, ['-c', `signmessage() { printf '%s\\0' "$@"; }; ${cmd}`], { encoding: 'utf8', env: ENV });
  return out.split('\0').slice(0, -1);
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === '.vitepress' || e.name === 'node_modules' ? [] : walk(p);
    return e.name.endsWith('.md') ? [p] : [];
  });
}

// 0. The rule itself, on the hostile cases.
const HOSTILE = ['Amt:$5 $HOME $(id)', 'run `id`', 'C:\\dir\\n\\', 'done!! !$', "it's 'q'", 'say "hi"', 'one\ntwo\n', 'café 日本語 🦀', ''];
for (const s of HOSTILE) {
  for (const shell of ['bash', 'sh']) {
    const got = execFileSync(shell, ['-c', `printf %s ${shellQuote(s)}`], { encoding: 'utf8', env: ENV });
    if (got !== s) fail(`shellQuote round trip failed in ${shell} for ${JSON.stringify(s)}: got ${JSON.stringify(got)}`);
  }
}

let examples = 0;
for (const file of walk(DOCS)) {
  const rel = path.relative(DOCS, file);
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  let inFence = false;
  lines.forEach((line, i) => {
    if (/^\s*```/.test(line)) { inFence = !inFence; return; }
    // 1. No double-quoted signing command anywhere (prose, code, or a JSON string).
    if (/signmessage\s+(\S+\s+)?\\?"/.test(line)) fail(`${rel}:${i + 1}: double-quoted signmessage command: ${line.trim()}`);
    // 2. Each command line in a code block parses into exactly signer + message.
    if (inFence && /^\s*(?:\.\/)?(?:verus\s+(?:-testnet\s+)?|run\s+)?signmessage\s/.test(line)) {
      examples++;
      let argv;
      try { argv = argvOf(line); } catch (e) { fail(`${rel}:${i + 1}: bash could not run the example: ${e.message}`); return; }
      if (argv.length !== 2) fail(`${rel}:${i + 1}: expected a signer and a message, bash saw ${JSON.stringify(argv)}`);
    }
  });
}
if (examples === 0) fail('found no signmessage examples in code blocks: the check is not looking where it should');

// 3. The worked quoting example in security/auth.md: the stated message and its quoted command agree in bash and sh.
const auth = fs.readFileSync(path.join(DOCS, 'security/auth.md'), 'utf8');
const stated = auth.match(/<!-- quoting-example-message: (.+?) -->/);
const shown = auth.match(/^(verus -testnet signmessage 'myagent@' .+)$/m);
if (!stated || !shown) fail('security/auth.md: the quoting example (message comment + command) is missing');
else {
  const message = JSON.parse(stated[1]);
  for (const shell of ['bash', 'sh']) {
    const argv = argvOf(shown[1], shell);
    if (argv[1] !== message) fail(`security/auth.md quoting example: ${shell} signs ${JSON.stringify(argv[1])}, not ${JSON.stringify(message)}`);
  }
  if (shown[1] !== `verus -testnet signmessage 'myagent@' ${shellQuote(message)}`) fail('security/auth.md quoting example is not the shellQuote form');
}

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`signing commands: ${examples} examples parse in bash; quoting rule round-trips ${HOSTILE.length} hostile cases`);
