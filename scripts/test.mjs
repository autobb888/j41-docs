// `npm test`: all tests that need no built pages, or the files that you name: `npm test -- test/menu.test.js`. What begins with `-` goes to the test
// runner of Node.js.
//
// The tests get an empty home folder, which is deleted afterwards, and of your own J41_ settings only the ones that say where a repo lies. So no test
// can read or change your ~/.j41, also when it starts the dispatcher. And none reaches another computer: test/helpers/no-network.js.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);
const options = process.argv.slice(2).filter((a) => a.startsWith('-'));
const named = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const gone = named.filter((f) => !fs.existsSync(f));
if (gone.length) {
  console.error(`There is no ${gone.join(', ')}.`);
  process.exit(2);
}
const NEEDS_THE_BUILD = 'old-addresses.test.js'; // npm run test:built
const files = named.length ? named : fs.readdirSync('test').filter((f) => /\.test\.(js|mjs)$/.test(f) && f !== NEEDS_THE_BUILD).map((f) => path.join('test', f));

const home = fs.mkdtempSync(path.join(os.tmpdir(), 'j41-test-home-'));
const WHERE = /^J41_(BACKEND|DISPATCHER|SDK|DASHBOARD|MCP|JAILBOX|SERVE|DIST)$/;
const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => WHERE.test(name) || !/^(J41_|XDG_|npm_)/i.test(name)));
Object.assign(env, { HOME: home, USERPROFILE: home, NODE_ENV: 'test', J41_NPX: path.join(process.env.npm_config_cache ?? path.join(os.homedir(), '.npm'), '_npx') });
const tests = spawn(process.execPath, ['--require', './test/helpers/no-network.js', '--test', ...options, ...files], { env, stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => tests.kill(signal));
tests.on('close', (code) => {
  fs.rmSync(home, { recursive: true, force: true });
  process.exit(code ?? 1);
});
