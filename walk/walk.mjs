// Types what a page says, on an empty computer, and compares what comes back.
//
//   npm run walk -- sell/model-key sell/data-table     these pages, and those that they need first
//   npm run walk                                       every page with `walk: machine`
//   --values my-values.json                            what stands for <a-name> (walk/values.example.json, if you don't say)
//   --out folder                                       write down what the terminal showed, without the secrets
//
// It needs Docker, and the dispatcher with its packages beside this repo (or J41_DISPATCHER). The computer is a container without a network, so what needs an
// account, Junction41, Docker, a web address or money is left out (walk/needs.mjs), and stands in the report as left out. It ends with 1 at the first difference.
import fs from 'node:fs';
import path from 'node:path';
import { allPages } from '../scripts/lib/pages.mjs';
import { isHowTo } from '../scripts/lib/page-form.mjs';
import { repo } from '../scripts/lib/repos.mjs';
import { follow, inOrder, report } from './follow.mjs';
import { machine } from './machine.mjs';

const args = process.argv.slice(2);
const option = (name) => { const at = args.indexOf(name); return at < 0 ? null : args.splice(at, 2)[1]; };
const out = option('--out');
if (out) fs.mkdirSync(out, { recursive: true }); // said at once if it can't be, and not after the walk
const given = JSON.parse(fs.readFileSync(option('--values') ?? new URL('./values.example.json', import.meta.url), 'utf8'));
const values = Object.fromEntries(Object.entries(given).filter(([, v]) => v.text !== undefined).map(([name, v]) => [name, v.text]));
const secrets = Object.values(given).filter((v) => v.secret).map((v) => v.text);

const pages = allPages();
const wanted = args.length ? args : pages.filter((p) => isHowTo(p) && p.top.walk === 'machine').map((p) => p.address);
const order = inOrder(wanted, pages);
const dispatcher = repo('dispatcher');
if (!dispatcher) { console.error('walk: no dispatcher beside this repo (set J41_DISPATCHER)'); process.exit(2); }

const m = await machine({ dispatcher, modelKey: values.key });
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => { m.end(); process.exit(130); });
let result;
try { result = await follow(order, m, { values, secrets }); } finally { m.end(); }
const said = report(result);
if (out) fs.writeFileSync(path.join(out, 'walk.txt'), `${said}\n\n${result.shown}`);
console.log(said);
if (!result.ok) console.log(`\n${result.shown.split('\n── ').at(-1)}`);
process.exit(result.ok ? 0 : 1);
