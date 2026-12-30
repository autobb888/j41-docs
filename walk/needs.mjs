// What a command needs that an empty computer hasn't. The first line that fits a command, or an answer that is given to it, counts.
// A step that needs what this machine lacks is left out and stands in the report as left out. It never counts as followed.
export const NEEDS = [
  ['the-internet', /^(curl|wget|npm|npx|yarn) |^j41-dispatcher (signing (full|light)|node (setup|update))\b/],
  ['a-computer-of-its-own', /(^|&& )(sudo|systemctl|loginctl|crontab) /],
  ['a-web-address', /^cloudflared | --webhook-url /],
  ['docker', /^docker |^j41-dispatcher (build-image|start|stop|restart|update|doctor)\b|Security Setup|→ \[7\] Start/],
  ['a-dispatcher-that-runs', /^j41-dispatcher (ctl|attention|sales|logs|approvals|purchases|spend|events)(?![\w-])|^node buy\.mjs /],
  ['an-ai-client', /^claude /],
  ['a-model-of-its-own', /^ollama /],
  ['junction41', /^j41-dispatcher (setup|guest|wallet|buyer|listings|chat|access|complete|register|finalize|recover|inspect|activate|deactivate|availability|service-price|add-service|remove-service|update-profile|respond-dispute|refunds \w+|earnings|apply-bounty|list-bounties|my-bounties|sales-mode|allowlist|keys|offer|helpers|brand|wanted|api-setup|data-setup|datasets (publish .*--yes|list|retire|unpublish)|hire|decline|warnings|settled|sealed|skill (publish|get|show|add|updates|trust|result))\b|→ \[(5|18)\]/],
];
export const MACHINE_CAN_HAVE = NEEDS.map(([what]) => what);

/** What this command and its answers need and `has` doesn't have, or null. */
export function lacks(command, asks, has = []) {
  return NEEDS.find(([what, fits]) => !has.includes(what) && [command, ...asks].some((l) => fits.test(l)))?.[0] ?? null;
}
