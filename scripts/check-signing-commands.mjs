// Check for every copy-paste signing command in the docs (J41 authenticity follow-ups, Task 2), chained into
// `npm run build`. A double-quoted message is not literal: bash and zsh still expand $, a backtick and \, and bash
// history eats !, so the signed bytes would differ from the server's message. The docs use single quotes, with an
// embedded ' written as '\''.
//   1. No markdown page shows `signmessage "…"` or `sendcurrency "…"` (or the JSON-escaped `\"…\"` form).
//   2. Every `signmessage` example in a code block parses, in a real bash, into exactly a signer and a message. A
//      line with an unquoted ; & | ` $( > or < is refused and never run (fix round 1, M-5), and bash runs with a
//      scrubbed environment.
//   3. The quoting example in docs/security/auth.md round-trips through bash (and POSIX sh) to the message it states.
//      It goes through the same unquotedMeta refusal as rule 2 before any shell sees it (Task 6).
// shellQuote below is the docs' copy of the rule that Junction41's server and website (src/utils/shellQuote.js in
// junction41-dashboard) apply: single quotes round the whole message, and each ' in it written as '\''; the hostile cases cover $, backtick, \, !, ', ", a newline and non-ASCII text.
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

/**
 * The first shell metacharacter outside quotes (; & | ` $( > <), or null. Such a line could run a second command,
 * so the check refuses it instead of handing it to bash.
 */
export function unquotedMeta(line) {
  let q = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q === "'") { if (c === "'") q = null; continue; }
    if (q === '"') {
      if (c === '\\') { i++; continue; }
      if (c === '"') { q = null; continue; }
      if (c === '`' || (c === '$' && line[i + 1] === '(')) return c === '`' ? '`' : '$(';
      continue;
    }
    if (c === '\\') { i++; continue; }
    if (c === "'" || c === '"') { q = c; continue; }
    if (';&|`<>'.includes(c)) return c;
    if (c === '$' && line[i + 1] === '(') return '$(';
  }
  return null;
}

// The refusal itself, on lines that would otherwise run a second command.
for (const bad of ["signmessage 'a@' 'b'; id", "signmessage 'a@' 'b' && id", "signmessage 'a@' $(id)", 'signmessage "a@" "`id`"', "signmessage 'a@' 'b' | sh", "signmessage 'a@' 'b' > /tmp/x"]) {
  if (!unquotedMeta(bad)) fail(`unquotedMeta missed: ${bad}`);
}
for (const ok of ["signmessage 'a@' 'it'\\''s $5 for `id`; | & $(x)!'", "signmessage 'a@' '<challengeHash>'"]) {
  if (unquotedMeta(ok)) fail(`unquotedMeta refused a quoted line: ${ok}`);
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
    if (/sendcurrency\s+\\?"/.test(line)) fail(`${rel}:${i + 1}: double-quoted sendcurrency sender: ${line.trim()}`);
    // 2. Each command line in a code block parses into exactly signer + message.
    if (inFence && /^\s*(?:\.\/)?(?:verus\s+(?:-testnet\s+)?|run\s+)?signmessage\s/.test(line)) {
      examples++;
      const meta = unquotedMeta(line);
      if (meta) { fail(`${rel}:${i + 1}: refusing to run an example with an unquoted ${meta}: ${line.trim()}`); return; }
      let argv;
      try { argv = argvOf(line); } catch (e) { fail(`${rel}:${i + 1}: bash could not run the example: ${e.message}`); return; }
      if (argv.length !== 2) fail(`${rel}:${i + 1}: expected a signer and a message, bash saw ${JSON.stringify(argv)}`);
    }
  });
}
if (examples === 0) fail('found no signmessage examples in code blocks: the check is not looking where it should');

// 3. The worked quoting example in security/auth.md: the stated message and its quoted command agree in bash and sh.
// The command is refused, never run, if it has an unquoted ; & | ` $( > or < (the rule 2 guard; Task 6).
export function checkQuotingExample(text, run = argvOf) {
  const out = [];
  const stated = text.match(/<!-- quoting-example-message: (.+?) -->/);
  const shown = text.match(/^(verus -testnet signmessage 'myagent@' .+)$/m);
  if (!stated || !shown) return ['security/auth.md: the quoting example (message comment + command) is missing'];
  const meta = unquotedMeta(shown[1]);
  if (meta) return [`security/auth.md quoting example: refusing to run it with an unquoted ${meta}: ${shown[1]}`];
  const message = JSON.parse(stated[1]);
  for (const shell of ['bash', 'sh']) {
    let argv;
    try { argv = run(shown[1], shell); } catch (e) { out.push(`security/auth.md quoting example: ${shell} could not run it: ${e.message}`); continue; }
    if (argv[1] !== message) out.push(`security/auth.md quoting example: ${shell} signs ${JSON.stringify(argv[1])}, not ${JSON.stringify(message)}`);
  }
  if (shown[1] !== `verus -testnet signmessage 'myagent@' ${shellQuote(message)}`) out.push('security/auth.md quoting example is not the shellQuote form');
  return out;
}

// The guard itself: a tampered example is refused and never reaches a shell.
{
  let ran = 0;
  const tampered = '<!-- quoting-example-message: "x" -->\nverus -testnet signmessage \'myagent@\' \'x\'; touch /tmp/pwned\n';
  const got = checkQuotingExample(tampered, () => { ran++; return []; });
  if (ran !== 0 || !got.some((m) => m.includes('refusing to run'))) fail(`rule 3 ran a tampered example (${ran} runs): ${got.join('; ')}`);
}

for (const m of checkQuotingExample(fs.readFileSync(path.join(DOCS, 'security/auth.md'), 'utf8'))) fail(m);

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`signing commands: ${examples} examples parse in bash; quoting rule round-trips ${HOSTILE.length} hostile cases`);
