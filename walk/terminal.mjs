// A terminal in which the walk types. `script` (it comes with every Linux) makes one, on this computer or in the walk's machine: `into` is what stands in
// front of the command that starts it, such as docker exec -i <id>.
import { spawn } from 'node:child_process';
import { plain } from './compare.mjs';

const quote = (s) => `'${s.replaceAll('\'', '\'\\\'\'')}'`;
const wait = (ms) => new Promise((go) => { setTimeout(go, ms); });

/** One command in a terminal of its own. The folder in which it ends is where the next one begins, as with a person who types. */
export class Typed {
  constructor(command, { into = [], env, keep = '$HOME/.walk-folder' }) {
    const line = `stty rows 60 cols 200; cd "$(cat "${keep}" 2>/dev/null || echo "$HOME")"; ${command}\n__is=$?; pwd > "${keep}"; exit $__is`;
    const [program, ...args] = [...into, 'script', '-qefc', `bash -c ${quote(line)}`, '/dev/null'];
    this.raw = '';
    this.code = null;
    this.child = spawn(program, args, { env, stdio: ['pipe', 'pipe', 'pipe'] });
    this.child.stdin.on('error', () => { /* it has ended: `code` says so */ });
    for (const s of [this.child.stdout, this.child.stderr]) s.setEncoding('utf8').on('data', (d) => { this.raw += d; });
    this.child.on('close', (code) => { this.code = code ?? 1; });
    this.child.on('error', (e) => { this.raw += `\n${e.message}\n`; this.code = 127; });
  }

  get text() { return plain(this.raw); }
  type(keys) { if (this.code === null) this.child.stdin.write(keys); }

  /** Waits until `is(text)` gives something, or the command has ended, or the time is over. */
  async until(is, ms) {
    const end = Date.now() + ms;
    for (;;) {
      const found = is(this.text);
      if (found) return found;
      if (this.code !== null) return is(this.text);
      if (Date.now() > end) return null;
      await wait(40);
    }
  }

  stop() { if (this.code === null) this.child.kill('SIGTERM'); }
}

/**
 * Answers a question. In a list, where ❯ stands before the line that is chosen, it goes down until that is the right one. `Enter` alone is the key.
 * @returns {Promise<string|null>} why it didn't work
 */
export async function answer(typed, question, says, from, ms) {
  const asked = await typed.until((t) => { const at = t.indexOf(question, from); return at < 0 ? null : { at }; }, ms);
  if (!asked) return `it didn't ask "${question}"`;
  await wait(120); // a list is drawn after its question
  const chosen = () => typed.text.slice(asked.at).split('\n').filter((l) => /^ ?❯/.test(l)).at(-1)?.replace(/^ ?❯ ?/, '').trim();
  if (chosen() !== undefined) {
    const first = chosen();
    for (let i = 0; i < 80 && !chosen().includes(says); i += 1) {
      const before = typed.raw.length;
      typed.type('\u001b[B');
      await typed.until(() => typed.raw.length > before, 2000);
      await wait(30);
      if (i > 0 && chosen() === first) return `"${says}" doesn't stand in the list under "${question}"`;
    }
    if (!chosen().includes(says)) return `"${says}" doesn't stand in the list under "${question}"`;
    typed.type('\r');
  } else typed.type(says === 'Enter' ? '\r' : `${says}\r`);
  return null;
}
