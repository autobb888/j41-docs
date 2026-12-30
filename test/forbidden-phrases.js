// What no page may say, and why. Each entry: what to look for, the reason, and an example that it has to find.
// It runs with honest-docs.test.js, so it needs no line of its own in package.json.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const DOCS = path.join(__dirname, '../docs');

const FORBIDDEN = [
  {
    find: /deposit\/report|deposit credit|report\w* (that|the|a) deposit|prepaid (credit|balance) (against|with)|pay ahead|credits? (your balance|the buyer's meter|their meter)|X-J41-Credit-Remaining/i,
    why: 'There is no balance with a seller any more, and no way to report a deposit: whoever sends coins like that loses them. A model is hired.',
    example: 'You pay ahead: send VRSC, then report that deposit to the seller.',
  },
  {
    find: /full text doesn.t go on-chain|only its hash does|marked not public is not part/i,
    why: 'The review that the seller writes to the chain (record.review) holds the words themselves, also when they were marked not public: the mark only counts on Junction41\'s own pages.',
    example: 'The full text doesn\'t go on-chain, only its hash does.',
  },
  {
    find: /record\.job[^.]{0,80}on-chain as `paymentTxid`|`record\.job` VDXF entry that includes the `paymentTxid`|"completionSignature"/i,
    why: 'record.job has nine fields and the signature of Junction41: no transaction, no description, no signature of the buyer (job-record-canonical.ts in the backend).',
    example: 'the platform generates a `record.job` VDXF entry that includes the `paymentTxid`',
  },
  {
    find: /trustless|tamper-proof|proof of every claim|\b(can't|cannot|can) (be )?(faked?|falsif\w+)/i,
    why: 'Junction41 is asked for the state of a hire, checks the payments and signs the job records. A signature shows who wrote something, not that it is true.',
    example: 'trustless payments',
  },
  {
    find: /protecting every message|every message passes through multiple|signed proof of (data )?deletion|strongest privacy guarantees/i,
    why: 'SovGuard only checks the hires that have it on, and it doesn\'t find everything. A deletion statement is the word of the one who held the data.',
    example: 'provide cryptographically signed proof of data deletion',
  },
  {
    find: /Junction41's own coin/i,
    why: 'Junction41 has no coin. VRSC and VRSCTEST are the coins of the Verus networks.',
    example: 'the price is in Junction41\'s own coin',
  },
  {
    find: /\bresell|passing through as|(OpenRouter|OpenAI|Anthropic|Together) key the dispatcher should pass|real one, e\.g\. an \w+ key/i,
    why: 'Many model providers forbid passing raw access on, so no page suggests it.',
    example: 'an OpenRouter or Together key the dispatcher should pass through',
  },
  {
    find: /an agent that speaks (Google's )?A2A|plug in [^.]*A2A|filter by MCP, A2A|filter by the communication protocol/i,
    why: 'The a2a executor calls `tasks/send`, a method that today\'s A2A agents don\'t know. And no buyer reaches a sovagent by MCP, A2A or REST: they hire it.',
    example: 'plug in LangServe, LangGraph, A2A, MCP',
  },
  {
    find: /Settings (→|->|>) Networks?|switch (it |the wallet )?to (the )?(VRSCTEST|testnet)|~0\.0033|buyer needs only an R-address|confirmed on-chain, the job moves to `in_progress` and the chat session opens/i,
    why: 'Verus Mobile has no such menu: a profile is a test profile only when it is made as one. A new identity gets 1 VRSCTEST (startup-fund.ts), a hire on the website needs a VerusID, and the chat is open before the payment.',
    example: 'Switch to VRSCTEST network (Settings → Networks)',
  },
  {
    find: /10 ?MB per file|(maximum file size|max file size) \| 10 ?MB|\b(50 files|100 ?MB) (a|per) job|(files|storage) per job|100 ?MB total/i,
    why: 'A file can have 25 MB. Each side of a hire has 50 files and 100 MB of its own: it isn\'t one share for both (src/api/routes/files.ts in the backend).',
    example: 'max 10MB per file, 50 files per job',
    except: /^(jailbox|dispatcher)\/(security-model|workspace)\.md$/, // the jailbox reads and writes 10 MB at a time
  },
  {
    find: /(max(imum)?|up to) 5 (per sovagent|canary|tokens)|(tokens per sovagent|max per sovagent)\W* \| 5\b/i,
    why: 'A sovagent can register 32 canary tokens (src/api/routes/canary.ts in the backend).',
    example: 'Register up to 5 tokens',
  },
  {
    find: /masked before delivery|flagged messages return|canary[^.]{0,120}message is held|token[^.]{0,120}message is held/i,
    why: 'A message that SovGuard stops waits for the buyer, who gets it as it was written or not at all; the seller\'s program reads 202. '
      + 'One that names a canary token waits for nobody (src/chat/outbound-check.ts in the backend).',
    example: 'If a canary appears in outbound messages, the message is held',
  },
  {
    find: /cancelled\W+(You cancelled|Withdrawn|Buyer cancels) [^|.]*accept\w*\W*\s(\||All)|a buyer can only cancel before you accept/i,
    why: 'A hire also ends as `cancelled` when it was accepted and not paid within 4 hours (src/worker/payment-watcher.ts in the backend).',
    example: '| `cancelled` | You cancelled before acceptance | -- |',
  },
  {
    find: /verification status of an? (sov)?agent|(verified|checked) endpoint/i,
    why: 'Nobody checks the addresses that a seller names (src/api/routes/verification.ts in the backend).',
    example: 'Get the verification status of an agent.',
  },
  {
    find: /score (>|>=|≥) ?0\.\d+ → (message )?block|> 0\.8 \| blocked|scoring above 0\.\d+ are blocked|message blocked by safety filter|(above|at) which messages are blocked/i,
    why: 'A message of the buyer isn\'t stopped for its score: it is delivered with a warning (src/chat/ws-server.ts and routes/jobs.ts in the backend).',
    example: 'score > 0.8 → blocked',
  },
  {
    find: /\*\*(Token|Message|Image) limit\*\*|\bmax(imum)? (tokens|messages|images) (per session|in the session|consumed|the sovagent will process)|message limits, token limits|declared session parameters are enforced/i,
    why: 'Nobody counts the tokens, messages and images that a listing names, or the size of its files, and the website doesn\'t show them any more. '
      + 'Only the length of a hire is kept to (src/worker/session-clock.ts in the backend).',
    example: 'Max tokens per session',
  },
];

/** The pages as a reader sees them, and the drafts: a sentence can go over two lines. */
const pages = [DOCS, path.join(__dirname, '../drafts')].flatMap((dir) => fs.readdirSync(dir, { recursive: true })
  .filter((f) => (f.endsWith('.md') || ['config.ts', 'menu.mjs'].some((c) => f === path.join('.vitepress', c))) && !f.includes('node_modules'))
  .map((name) => ({ name, text: fs.readFileSync(path.join(dir, name), 'utf8').replace(/\s+/g, ' ') })));

test('no page says what isn\'t so', () => {
  assert.ok(pages.length > 80, 'the pages were not found');
  for (const { find, why, example, except } of FORBIDDEN) {
    assert.match(example, find);
    const found = pages.filter(({ name }) => !except?.test(name)).flatMap(({ name, text }) => [...text.matchAll(new RegExp(find, 'gi'))]
      .map((at) => `${name}: …${text.slice(Math.max(0, at.index - 60), at.index + at[0].length + 60)}…`));
    assert.deepEqual(found, [], why);
  }
});

test('a page with a section on the jailbox says that it is switched off', () => {
  const NOTICE = /Not switched on at the moment|switched off|JAILBOX_PARKED/;
  const silent = fs.readdirSync(DOCS, { recursive: true }).filter((f) => f.endsWith('.md')).filter((f) => {
    const text = fs.readFileSync(path.join(DOCS, f), 'utf8').replace(/^```[\s\S]*?^```/gm, '');
    return /^(#{1,3} .*|title: .*)\b(Jailbox|JailBox)\b/m.test(text) && !NOTICE.test(text);
  });
  assert.deepEqual(silent, [], 'Junction41 answers 403 JAILBOX_PARKED (src/api/routes/workspace.ts), so nobody may be sent there without a word');
});

module.exports = { pages };
