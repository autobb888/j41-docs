// Our other repos beside this one: `junction41-dashboard` and so on, or in a workspace of worktrees (`wt-docs-sales`) the ones with the same
// ending. Name one yourself with its variable. The server's repo isn't public; all others are.
import fs from 'node:fs';
import path from 'node:path';
import { HOME } from './pages.mjs';

const REPOS = {
  server: ['J41_BACKEND', 'junction41', 'j41'], dispatcher: ['J41_DISPATCHER', 'j41-sovagent-dispatcher', 'disp'], sdk: ['J41_SDK', 'j41-sovagent-sdk', 'sdk'],
  website: ['J41_DASHBOARD', 'junction41-dashboard', 'dash'], mcp: ['J41_MCP', 'j41-sovagent-mcp-server', 'mcp'], jailbox: ['J41_JAILBOX', 'j41-jailbox', 'jailbox'],
};
const tag = /^wt-docs-(.+)$/.exec(path.basename(HOME))?.[1];

/** The folder of a repo, or undefined. */
export function repo(name) {
  const [env, dir, short] = REPOS[name];
  return [process.env[env], tag && path.join(HOME, '..', `wt-${short}-${tag}`), path.join(HOME, '..', dir)].filter(Boolean).find((d) => fs.existsSync(path.join(d, 'src')));
}
export const repoNames = Object.keys(REPOS);

function ruleFile(file) {
  const dir = repo('sdk');
  if (!dir) throw new Error('no SDK beside this repo: put j41-sovagent-sdk there, or name its folder with J41_SDK');
  return fs.readFileSync(path.join(dir, 'rules', file), 'utf8');
}
/** A file of the rulebook, from `rules/` of the SDK: the words and numbers that all programs of Junction41 share. */
export const rules = (file) => JSON.parse(ruleFile(file));
/** Does anybody run a sovagent for somebody else yet? Not while the text that host and owner sign is off in the rules. */
export const isHostingOpen = () => rules('texts.json').texts.find((t) => t.id === 'J41-GUEST|v:1').state !== 'off';
