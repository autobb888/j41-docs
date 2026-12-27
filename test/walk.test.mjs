// The walk follows a page: these tests give it small pages and a small program, in a terminal of this computer with a home folder of its own.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { plain, seen } from '../walk/compare.mjs';
import { follow, inOrder, report } from '../walk/follow.mjs';
import { lacks } from '../walk/needs.mjs';
import { Typed } from '../walk/terminal.mjs';
import { allPages, readPage } from '../scripts/lib/pages.mjs';
import { isHowTo } from '../scripts/lib/page-form.mjs';

const skip = (() => { try { execFileSync('script', ['--version'], { stdio: 'ignore' }); return false; } catch { return 'no `script` on this computer'; } })();
const F = '```';
const block = (mark, text) => `${F}${mark}\n${text}\n${F}\n`;
const page = (name, top, ...blocks) => readPage(`sell/${name}.md`, `---\ntitle: ${name}\n${top}\n---\n\n${blocks.join('\n')}`);

/** A machine that is a folder of its own on this computer. */
function here(t, has = []) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'j41-walk-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const env = { PATH: process.env.PATH, HOME: home, TERM: 'xterm', LANG: 'C.UTF-8' };
  return { home, has, type: (command) => new Typed(command, { env }), save: (name, text) => fs.writeFileSync(path.join(home, name), text) };
}
const walk = (t, pages, o = {}, has) => follow(pages, here(t, has), { ...o, time: { ask: 4000, see: 4000, end: 4000 } });

test('what stands on a page is held against what the terminal showed', () => {
  const shown = plain('\u001b[32mMade:\u001b[0m  iABC\r\nsome line\r\nand one more\r\nReady   in 3 s.\r\n');
  assert.deepEqual(seen('Made: <address>\n…\nReady in … s.', shown).values, { address: 'iABC' });
  assert.equal(seen('Made: <address>\nReady in … s.', shown).ok, false, 'a line in between that the page doesn\'t name');
  assert.equal(seen('Made: <address>', shown, { address: 'iXYZ' }).missing, 'Made: <address>', 'another one than before');
  assert.equal(seen('Ready in … s!', shown).missing, 'Ready in … s!');
});

test('a page is followed: save, type, answer, compare, and use what came back', { skip }, async (t) => {
  const p = page('one', 'walk: machine',
    block('bash save tool.sh', 'read -p "Your name? " name\nread -s -p "Password: " word\necho\necho "Hello $name, your number is 4711"\necho done > word.txt'),
    block('bash run', 'mkdir work && cd work && bash ../tool.sh'), block('text ask', 'Your name? → Ada\nPassword: → <word>'), block('text see', 'Hello Ada, your number is <number>'),
    block('bash run', 'cat word.txt && echo number <number>'), block('text see', 'done\nnumber 4711'));
  const r = await walk(t, [p], { values: { word: 'open' } });
  assert.deepEqual(r.steps.map((s) => s.is), ['done', 'done', 'done'], report(r));
  assert.match(report(r), /Followed whole: \/sell\/one\./);
});

test('a list is answered by going down to the right line', { skip }, async (t) => {
  const list = `const all=['red','green','light  blue'];let at=0;const draw=()=>process.stdout.write('\\u001b[2K\\u001b[G? Which colour?\\n'+all.map((c,i)=>(i===at?'❯ ':'  ')+c).join('\\n')+'\\n');
process.stdin.setRawMode(true);process.stdin.setEncoding('utf8').on('data',(k)=>{if(k==='\\u001b[B'){at=(at+1)%3;draw();}if(k==='\\r'){console.log('You took '+all[at]);process.exit(0);}});draw();`;
  const p = (says) => page('list', 'walk: machine', block('js save list.js', list), block('bash run', 'node list.js'), block('text ask', `Which colour? → ${says}`), block('text see', 'You took light blue'));
  assert.equal((await walk(t, [p('light  blue')])).ok, true);
  const no = await walk(t, [p('yellow')]);
  assert.match(no.steps.at(-1).why, /"yellow" doesn't stand in the list/);
});

test('a page that says something else than the program is found, and nothing after it is done', { skip }, async (t) => {
  const p = page('wrong', 'walk: machine', block('bash run', 'echo Ready.'), block('text see', 'Finished.'), block('bash run', 'echo never'));
  const r = await walk(t, [p]);
  assert.equal(r.ok, false);
  assert.deepEqual(r.steps.map((s) => [s.is, s.why]), [['differs', 'it doesn\'t show: Finished.']]);
  const failed = await walk(t, [page('fails', '', block('bash run', 'echo Ready. && false'), block('text see', 'Ready.'))]);
  assert.equal(failed.steps[0].why, 'it ended with 1');
  const unknown = await walk(t, [page('unknown', '', block('bash run', 'echo <who>'))]);
  assert.equal(unknown.steps[0].why, 'nobody said what <who> is');
});

test('what is left out stands in the report with its reason, and such a page isn\'t followed whole', { skip }, async (t) => {
  const p = page('some', 'walk: machine', block('bash skip needs-a-card', 'nvidia-smi'), block('text see', 'a card'), block('bash run', 'j41-dispatcher start'), block('text see', 'Ready'), block('bash run', 'echo end'));
  const r = await walk(t, [p]);
  assert.deepEqual(r.steps.map((s) => [s.is, s.why]), [['left out', 'needs-a-card'], ['left out', 'needs docker'], ['done', null]]);
  assert.match(report(r), /1 steps followed, 2 left out, 0 different\.\nFollowed whole: none\.\nOnly in part: \/sell\/some\. Don't write "walked"/);
  assert.equal(lacks('j41-dispatcher dashboard', ['What? → [6] Security Setup'], []), 'docker');
  assert.equal(lacks('j41-dispatcher start', [], ['docker']), null);
});

test('a window that stays open does, and is closed at the end', { skip }, async (t) => {
  const p = page('open', 'walk: machine', block('bash run stays', 'echo $$ > pid; echo Ready.; while true; do sleep 0.2; done'), block('text see', 'Ready.'), block('bash run', 'kill -0 $(cat pid) && echo it runs'), block('text see', 'it runs'));
  const r = await walk(t, [p]);
  assert.equal(r.ok, true, report(r));
  const ended = await walk(t, [page('ends', '', block('bash run stays', 'echo Ready.; exit 0'), block('text see', 'Ready.'))]);
  assert.equal(ended.steps[0].why, 'it ended by itself (0), and the page says that it stays');
});

test('a secret never stands in what is written down', { skip }, async (t) => {
  const p = page('secret', '', block('bash run', 'read -p "Key: " key; echo "it is $key"; echo <key> >&2'), block('text ask', 'Key: → <key>'), block('text see', 'something else'));
  const r = await walk(t, [p], { values: { key: 'sk-very-secret' }, secrets: ['sk-very-secret'] });
  assert.equal(r.ok, false);
  assert.ok(r.shown.includes('it is •••'), r.shown);
  assert.ok(!JSON.stringify(r).includes('sk-very-secret'), r.shown);
});

test('the pages that come first are followed first, each once', () => {
  const [a, b, c] = [page('a', 'needs: []'), page('b', 'needs: [sell/a]'), page('c', 'needs: [sell/b, sell/a]')];
  assert.deepEqual(inOrder(['sell/c', 'sell/a'], [a, b, c]).map((p) => p.address), ['/sell/a', '/sell/b', '/sell/c']);
  assert.throws(() => inOrder(['sell/d'], [a]), /no page \/sell\/d/);
});

test('each page that a machine follows begins with something to do', () => {
  for (const p of allPages().filter((x) => isHowTo(x) && x.top.walk === 'machine')) assert.ok(p.blocks.some((b) => ['run', 'save'].includes(b.mark)), p.file);
});
