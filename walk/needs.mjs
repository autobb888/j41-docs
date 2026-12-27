// What a command needs that an empty computer hasn't. The first line that fits a command, or an answer that is given to it, counts.
// A step that needs what this machine lacks is left out and stands in the report as left out. It never counts as followed.
export const NEEDS = [
  ['the-internet', /^(curl|wget|npm|npx|yarn) /],
  ['a-computer-of-its-own', /^sudo |^systemctl |^loginctl |^crontab /],
  ['docker', /^docker |^j41-dispatcher (build-image|start|stop|restart|update|doctor)\b|Security Setup|→ \[7\] Start/],
  ['junction41', /^j41-dispatcher (setup|register|finalize|recover|inspect|activate|deactivate|availability|service-price|add-service|remove-service|update-profile|respond-dispute|refunds|earnings|sales|attention|apply-bounty|list-bounties|sales-mode|allowlist|api-setup|data-setup|datasets (publish|retire|unpublish)|hire|warnings|settled)\b/],
];
export const MACHINE_CAN_HAVE = NEEDS.map(([what]) => what);

/** What this command and its answers need and `has` doesn't have, or null. */
export function lacks(command, asks, has = []) {
  return NEEDS.find(([what, fits]) => !has.includes(what) && [command, ...asks].some((l) => fits.test(l)))?.[0] ?? null;
}
