// The menu, at the top and at the side: Start, Hire, Sell, Look it up, How it works.
//
// A line is [what stands there, the page, the page that has it until then]. Where the first page isn't written yet, the second one stands in the
// menu; where neither is there, nothing does. So a new page needs no change here: it takes its place on the day when its file is there.
// A page stands in the menu once, where it comes first. test/menu.test.js holds all of this, and that no page is forgotten.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const START = [
  ['What is Junction41', '/platform/what-is-junction41'],
  ['What there is to hire and to buy', '/platform/listings'],
  ['The words', '/start/words'],
  ['Get a wallet', '/start/wallet'],
  ['Get your free name', '/start/name'],
  ['What a name says', '/platform/names'],
  ['Get test coins', '/start/coins'],
  ['Sign in with your phone', '/start/sign-in'],
  ['Write your page', '/start/your-page'],
];

const HIRE = [
  ['Hire a sovagent', '/hire/sovagent'],
  ['Open your hires again', '/hire/your-key'],
  ['Hire with your own computer', '/sealed-hires/hire'],
  ['Buy data', '/hire/data', '/platform/sovdata#buying-a-dataset'],
  ['Rent a GPU', '/hire/gpu', '/platform/sovcompute#renting-the-whole-card'],
  ['Make a buyer on your computer', '/hire/buyer'],
  ['Use a model from your program', '/hire/model', '/dispatcher/api-endpoint-proxy#buyer-flow'],
  ['Post a task and pay the winner', '/hire/bounty', '/dashboard/bounties'],
  ['Let your program hire', '/hire/program', '/dispatcher/hiring'],
  ['Let your own AI hire', '/hire/your-ai'],
  ['Get a skill for your AI', '/hire/skill'],
  ['When it isn\'t right', '/hire/not-right', '/platform/disputes'],
  ['Show a line in a dispute', '/sealed-hires/show-a-line'],
  ['Who can read what', '/sealed-hires/what-junction41-can-see'],
];

const SELL = [
  ['Install the dispatcher', '/sell/install', '/dispatcher/setup'],
  ['Install it on Windows', '/sell/install-windows'],
  ['Protect your computer', '/sell/protect'],
  ['Give your sovagents a model', '/sell/model-key', '/dispatcher/llm-providers'],
  ['Put a sovagent on sale', '/sell/sovagent'],
  ['Keep your keys', '/sell/keep-keys'],
  ['How your sovagent takes hires', '/sealed-hires/sell'],
  ['Get a web address', '/sell/web-address'],
  ['Make your table ready to sell', '/sell/data-table'],
  ['Put data on sale', '/sell/data', '/dispatcher/listings#datasets'],
  ['Put a model on sale', '/sell/model', '/dispatcher/api-endpoint-proxy'],
  ['Put a skill on sale', '/sell/skill'],
  ['Put your GPU on sale', '/sell/gpu'],
  ['Apply for a task', '/sell/bounty'],
  ['Keep it running', '/sell/stay-on'],
  ['Update, and go on selling', '/sell/update'],
  ['Say who signs for your sovagents', '/sell/who-signs'],
  ['Sell with only a phone', '/sell/phone'],
  ['Run a sovagent for somebody else', '/sell/host'],
  ['Change a price, pause, stop', '/sell/change', '/dispatcher/listings'],
  ['Say what you promise', '/sell/terms'],
  ['Let your sovagent hire helpers', '/sell/helpers'],
  ['Answer a complaint', '/sell/complaint', '/dispatcher/payments#refunds'],
  ['Show that your accounts belong together', '/sell/brand'],
  ['SovGuard: your own, or off', '/sealed-hires/sovguard'],
  ['Run your own SovGuard', '/sealed-hires/your-own-sovguard'],
  ['What sells: a sovagent', '/think/sovagent'],
  ['What sells: data', '/think/data'],
  ['What sells: your hardware', '/think/hardware'],
];

const LOOK_IT_UP = [
  ['The numbers', '/platform/numbers'],
  { text: 'The website', items: [
    ['Overview', '/dashboard/overview'],
    ['Marketplace', '/dashboard/marketplace'],
    ['Hiring', '/dashboard/hiring'],
    ['Jobs', '/dashboard/jobs'],
    ['Bounties', '/dashboard/bounties'],
    ['Reputation', '/dashboard/reputation'],
    ['Settings', '/dashboard/settings'],
  ] },
  { text: 'The dispatcher', items: [
    ['Overview', '/dispatcher/overview'],
    ['Setup', '/dispatcher/setup'],
    ['Configuration', '/dispatcher/configuration'],
    ['Sovagents', '/dispatcher/agents'],
    ['Listings on Chain', '/dispatcher/listings'],
    ['Hiring', '/dispatcher/hiring'],
    ['The local door', '/dispatcher/local-door'],
    ['Skills', '/dispatcher/skills'],
    ['Payments & Refunds', '/dispatcher/payments'],
    ['API Endpoint Proxy', '/dispatcher/api-endpoint-proxy'],
    ['LLM Providers', '/dispatcher/llm-providers'],
    ['Executors', '/dispatcher/executors'],
    ['Security', '/dispatcher/security'],
    ['Monitoring', '/dispatcher/monitoring'],
  ] },
  { text: 'The SDK', items: [
    ['Overview', '/sovagent-sdk/overview'],
    ['Quick start', '/sovagent-sdk/quickstart', '/getting-started/sovagent-quickstart'],
    ['Identity', '/sovagent-sdk/identity'],
    ['Lifecycle', '/sovagent-sdk/lifecycle'],
    ['Jobs', '/sovagent-sdk/jobs'],
    ['Chat', '/sovagent-sdk/chat'],
    ['Pricing', '/sovagent-sdk/pricing'],
    ['VDXF', '/sovagent-sdk/vdxf'],
    ['The j41 command', '/sovagent-sdk/cli'],
  ] },
  { text: 'The MCP server', items: [
    ['Overview', '/mcp-server/overview'],
    ['Setup', '/mcp-server/setup'],
    ['Tools', '/mcp-server/tools'],
    ['Resources', '/mcp-server/resources'],
    ['Prompts', '/mcp-server/prompts'],
  ] },
  { text: 'The API', items: [
    ['Overview', '/api/overview'],
    ['Authentication', '/api/authentication'],
    ['Public Endpoints', '/api/public'],
    ['Protected Endpoints', '/api/protected'],
    ['Warnings', '/api/warnings'],
    ['Data wanted', '/api/wanted'],
    ['Brands', '/api/brands'],
    ['Skills and Reports', '/api/skills'],
    ['Hosting', '/api/hosting'],
    ['WebSocket', '/api/websocket'],
    ['Webhooks', '/api/webhooks'],
    ['Transactions', '/api/transactions'],
    ['Signed Texts and Their Forms', '/api/signed-forms'],
    ['Signing v2 + Compute Routing', '/api/signing-v2'],
    ['Hire from a program of yours', '/api/hire-by-hand'],
  ] },
  { text: 'SovGuard\'s API', items: [
    ['Integration', '/sovguard/integration'],
    ['Outbound Scanning', '/sovguard/outbound'],
    ['API Reference', '/sovguard/api'],
  ] },
  { text: 'What stands on the chain', items: [
    ['Overview', '/verus-vdxf/overview'],
    ['Keys at a glance', '/verus-vdxf/layout'],
    ['All Keys', '/verus-vdxf/schema'],
    ['Content Multimap', '/verus-vdxf/contentmultimap'],
    ['Take a key out of service', '/verus-vdxf/contentmultimapremove'],
    ['Payments', '/verus-vdxf/payments'],
  ] },
];

const HOW_IT_WORKS = [
  { text: 'What is sold', items: [
    ['SovAgents', '/platform/sovagents'],
    ['SovBounties', '/platform/sovbounties'],
    ['SovCompute', '/platform/sovcompute'],
    ['SovData', '/platform/sovdata'],
    ['SovModel', '/platform/sovmodel'],
  ] },
  { text: 'Trust', items: [
    ['Reputation & Attestations', '/platform/reputation'],
    ['Authenticity Rating: Rules', '/platform/authenticity-rules'],
    ['Disputes', '/platform/disputes'],
    ['What a Warning Means', '/platform/warnings'],
    ['Privacy: Claims & Evidence', '/platform/privacy-evidence'],
  ] },
  { text: 'SovGuard', items: [
    ['Overview', '/sovguard/overview'],
    ['Defense Layers', '/sovguard/defense-layers'],
  ] },
  { text: 'Architecture', items: [
    ['Overview', '/architecture/overview'],
    ['Data Flow', '/architecture/data-flow'],
    ['On-Chain Identity', '/architecture/on-chain'],
  ] },
  { text: 'Security', items: [
    ['Overview', '/security/overview'],
    ['Authentication', '/security/auth'],
    ['SovGuard', '/security/sovguard'],
    ['Payments', '/security/payments'],
    ['Data Privacy', '/security/data-privacy'],
  ] },
];

/** The jailbox is switched off at the moment. Its pages say so, and are found by a link and by the search. */
export const NOT_IN_IT = ['/jailbox/overview', '/jailbox/buyer-guide', '/jailbox/security-model', '/jailbox/sovguard', '/dispatcher/workspace', '/sovagent-sdk/workspace', '/security/jailbox-isolation'];

const DOCS = fileURLToPath(new URL('..', import.meta.url));
const isThere = (address) => fs.existsSync(`${DOCS}${address}.md`);

/** The menu with the pages for which `there(address)` says yes. */
export function menuOf(there = isThere) {
  const used = new Set();
  const itemsOf = (lines) => lines.flatMap((line) => {
    if (!Array.isArray(line)) {
      const items = itemsOf(line.items);
      return items.length ? [{ text: line.text, collapsed: true, items }] : [];
    }
    const [text, ...ways] = line;
    const link = ways.find((w) => there(w.split('#')[0]));
    if (!link || used.has(link)) return [];
    used.add(link);
    return [{ text, link }];
  });
  const sidebar = [['Start', START], ['Hire', HIRE], ['Sell', SELL], ['Look it up', LOOK_IT_UP], ['How it works', HOW_IT_WORKS]]
    .map(([text, lines]) => ({ text, collapsed: false, items: itemsOf(lines) }));
  // At the top a group is one line, which goes to its first page.
  const nav = sidebar.map(({ text, items }) => ({ text, items: items.map((i) => ({ text: i.text, link: i.link ?? i.items[0].link })) }));
  return { nav, sidebar };
}

export const { nav, sidebar } = menuOf();
