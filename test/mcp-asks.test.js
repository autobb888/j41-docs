// The MCP server asks the person before it hires or pays a stranger (2.6.0). The pages say so, with every code that its question can end with.
// Without its repo beside this one the codes can't be compared: then that is skipped, and says so.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const page = (name) => fs.readFileSync(path.join(__dirname, '../docs/mcp-server', name), 'utf8').replace(/\s+/g, ' ');

test('no page of the MCP server says that only addresses on the list are paid', () => {
  for (const name of ['overview.md', 'setup.md', 'tools.md']) assert.doesNotMatch(page(name), /(Payments|Money) goe?s? only to addresses|aren't checked on chain/, name);
  assert.match(page('overview.md'), /it asks you/i);
  assert.match(page('tools.md'), /\{#asks\}/);
});

test('every way in which a question can end stands on the pages, with the line for a program that can\'t ask', async (t) => {
  const { repo } = await import('../scripts/lib/repos.mjs');
  const mcp = repo('mcp');
  if (!mcp) return t.skip('no MCP server beside this repo');
  const code = fs.readFileSync(path.join(mcp, 'src/ask-person.ts'), 'utf8');
  const codes = new Set([...code.matchAll(/throw no\((?:[^']|'(?:\\'|[^'])*')*?, '([A-Z_]+)'\)/g)].map((m) => m[1]));
  assert.deepEqual([...codes].sort(), ['CANT_ASK', 'NOT_AGREED', 'NO_ANSWER']);
  for (const c of codes) assert.ok(page('setup.md').includes(`\`${c}\``), c);
  assert.equal(/WAIT_MS = (\d+) \* 60_000/.exec(code)[1], /(\d+) minutes without an answer/.exec(page('tools.md'))?.[1]);
  assert.match(page('tools.md'), /"operator": \[ \{ "address": "i…", "label": "[^"]+" \} \]/);
});
