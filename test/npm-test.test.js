// `npm test`: whoever runs it, with a dispatcher and a real ~/.j41 on the computer, no test gets at them, and none reaches another computer.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const { scripts } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
let base, home;
before(() => {
  base = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-npm-test-'));
  home = path.join(base, 'my-home');
  fs.mkdirSync(path.join(home, '.j41'), { recursive: true });
});
after(() => fs.rmSync(base, { recursive: true, force: true }));

/** Runs `npm test` as somebody whose own things are in `home`, on one file with this content. */
function npmTest(code, file = path.join(base, 'one.test.js')) {
  if (code) fs.writeFileSync(file, `const { it } = require('node:test'); const fs = require('node:fs'); const os = require('node:os'); const { spawnSync } = require('node:child_process');\n${code}`);
  const clean = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^(NODE_|J41_)/.test(name)));
  const r = spawnSync(process.execPath, ['scripts/test.mjs', file], { cwd: root, encoding: 'utf8',
    env: { ...clean, HOME: home, USERPROFILE: home, npm_config_userconfig: path.join(home, '.npmrc'), J41_WIF: 'my-own-key', J41_DISPATCHER: '/somewhere/dispatcher' } });
  const line = /SAID (.*)/.exec(r.stdout);
  return { status: r.status, out: r.stdout + r.stderr, said: line && JSON.parse(line[1]) };
}

test('each command that tests goes the same way', () => {
  assert.equal(scripts.test, 'node scripts/test.mjs');
  for (const [name, command] of Object.entries(scripts)) if (name.startsWith('test:')) assert.match(command, /^node scripts\/test\.mjs( test\/[\w-]+\.test\.js)+$/, name);
});

test('a test gets an empty home folder of its own, and of your settings only where a repo lies', () => {
  const { status, out, said } = npmTest(`it('looks', () => {
    console.log('SAID ' + JSON.stringify({ home: os.homedir(), files: fs.readdirSync(os.homedir()), mine: Object.entries(process.env).filter(([k, v]) => k === 'J41_WIF' || (v.startsWith(${JSON.stringify(home)}) && k !== 'J41_NPX')).map(([k]) => k), repo: process.env.J41_DISPATCHER }));
  });`);
  assert.equal(status, 0, out);
  assert.notEqual(said.home, home);
  assert.deepEqual([said.files, said.mine, said.repo], [[], [], '/somewhere/dispatcher']);
  assert.equal(fs.existsSync(said.home), false, 'the folder is gone afterwards');
});

test('a test reaches no other computer, and neither does a program that it starts', () => {
  const ask = 'fetch("https://docs.example.test/").then(() => "reached", (e) => e.cause?.message ?? e.message)';
  const { out, said } = npmTest(`it('asks', async () => {
    const child = spawnSync(process.execPath, ['-e', ${JSON.stringify(`${ask}.then(console.log)`)}], { encoding: 'utf8', env: { PATH: process.env.PATH } });
    console.log('SAID ' + JSON.stringify([await ${ask}, child.stdout.trim()]));
  });`);
  assert.equal(said?.length, 2, out);
  for (const s of said) assert.match(s, /docs\.example\.test isn't this computer, and no test may reach another one/);
});

test('a failed test is a failure, and a file that isn\'t there too', () => {
  assert.equal(npmTest('it("fails", () => { throw new Error("no"); });').status, 1);
  const { status, out } = npmTest(null, 'test/no-such.test.js');
  assert.equal(status, 2);
  assert.match(out, /There is no test\/no-such\.test\.js/);
});
