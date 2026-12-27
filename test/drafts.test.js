// drafts/ holds pages about what isn't open yet. They have the form of all pages and are held against the code like them (the other tests read both),
// and nobody is led to them. On the day on which it opens, a draft moves: git mv drafts/sell/packs.md docs/sell/packs.md
const { test } = require('node:test');
const assert = require('node:assert/strict');

const lib = import('../scripts/lib/pages.mjs');

test('there are drafts, and none stands in docs/ too', async () => {
  const { allPages, DRAFTS } = await lib;
  const drafts = allPages(DRAFTS).map((p) => p.address);
  assert.ok(drafts.length, 'no draft was found: take this folder and its tests away');
  const pages = allPages().map((p) => p.address);
  assert.deepEqual(drafts.filter((a) => pages.includes(a)), []);
});

/** The links of a page to our own pages: [address, mark]. */
const linksOf = (text) => [...text.matchAll(/\]\((\/[^)\s#]*)?(?:#([^)\s]+))?\)/g)].filter((m) => m[1] || m[2]).map((m) => [m[1], m[2]]);

test('no page leads to a draft', async () => {
  const { allPages, DRAFTS, withoutBlocks } = await lib;
  const drafts = allPages(DRAFTS).map((p) => p.address);
  assert.deepEqual(allPages().flatMap((p) => linksOf(withoutBlocks(p.text)).filter(([to]) => drafts.includes(to)).map(([to]) => `${p.file}: ${to}`)), []);
});

test('the links of a draft lead to a page or a draft, and to a mark that is there', async () => {
  const { allPages, DRAFTS, withDrafts, withoutBlocks, marksOf } = await lib;
  /** A heading without a mark of its own gets one from its words. */
  const fromWords = (text) => [...withoutBlocks(text).matchAll(/^#{2,4} ([^{\n]+)$/gm)].map((m) => m[1].trim().toLowerCase().replace(/[^\w ]/g, '').replaceAll(' ', '-'));
  const there = new Map(withDrafts().map((p) => [p.address, [...marksOf(p.text), ...fromWords(p.text)]]));
  const wrong = [];
  for (const p of allPages(DRAFTS)) {
    for (const [to = p.address, mark] of linksOf(withoutBlocks(p.text))) {
      if (!there.has(to)) wrong.push(`${p.file}: no page ${to}`);
      else if (mark && !there.get(to).includes(mark)) wrong.push(`${p.file}: no mark ${to}#${mark}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('no draft says that it isn\'t open yet: it is a page from the day on which it opens', async () => {
  const { allPages, DRAFTS } = await lib;
  assert.deepEqual(allPages(DRAFTS).filter((p) => p.top.soon).map((p) => p.file), []);
});
