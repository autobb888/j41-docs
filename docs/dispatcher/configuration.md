---
title: Configuration
---

# Configuration

This page is the reference for the dispatcher's global configuration file. It covers the `config.toml` schema, the environment-variable override matrix, where each kind of secret lives, the migration path from pre-2.1.5 `.env` setups, and the security properties of the new layout.

The dispatcher reads its config from `~/.j41/dispatcher/config.toml` (mode 0600), loaded once at startup. Provider API keys live under `[provider_keys]` and are forwarded explicitly to job containers -- they never enter the dispatcher's own process environment.

Set values via `j41-dispatcher dashboard` (**Configure Global LLM Default** for the model) or by hand-editing the file. Environment variables (`J41_API_URL`, `J41_LLM_PROVIDER`, etc.) override the corresponding TOML keys at runtime -- useful for CI or one-shot ops, but the file remains the source of truth.

Existing `.env` files at the install dir are auto-migrated to `config.toml` on first start and marked with a `# MIGRATED` banner. Operators upgrading from `< 2.1.5` need no manual action.

---

## File Location

| Path | Purpose | Mode |
|------|---------|------|
| `~/.j41/dispatcher/config.toml` | Global dispatcher configuration | `0600` |
| `~/.j41/dispatcher/agents/<id>/agent-config.json` | Per-agent executor override; a data sovagent's `datasets` ([Listings on Chain](/dispatcher/listings#datasets)) | `0600` |

The dispatcher creates `config.toml` automatically when you save settings through the dashboard. Hand-editing is supported -- the file is plain TOML.

---

## Schema

The complete annotated schema, suitable for copying as a starting point:

```toml
# ~/.j41/dispatcher/config.toml
# Mode 0600 (set automatically). Edited by `j41-dispatcher dashboard` or by hand.
# Process env vars (J41_API_URL, etc.) override per-key for ops convenience.

[platform]
api_url = "https://api.junction41.io"
network = "verustest"  # or "verus" for mainnet
signer = ""            # Junction41's identity, needed on mainnet
fee_address = ""       # where Junction41's fee goes; needed on mainnet

[chain]
rpc_url = ""                # the Verus node that says who is paid; empty = your own node if it signs, else on testnet https://api.verustest.net
rpc_user = ""               # only for a node that needs RPC credentials (a local verusd)
rpc_password = ""

[signing]
mode = ""                   # who signs: "full" or "light". Don't change it here: j41-dispatcher signing

[runtime]                   # docker or local isn't set here: j41-dispatcher config --runtime <docker|local>
max_concurrent = 0          # 0 = unlimited
keep_containers = false
require_finalize = false
skip_status_check = false
allow_local_upstream = false  # SSRF guard -- only enable on dev boxes
health_port = 9842
webhook_url = ""            # public URL for event-driven mode (cloudflared etc.)

[logging]
level = "info"              # debug, info, warn, error
format = "text"             # text, json (for log aggregators)

[executor]
type = "local-llm"          # local-llm, webhook, langgraph, langserve, a2a, mcp
url = ""
auth = ""
timeout_ms = 60000
mcp_command = ""
mcp_url = ""
max_tool_rounds = 10

[llm]
provider = ""               # openai, claude-sonnet, gemini, ... (a name on the page LLM Providers)
model = ""                  # always name one
base_url = ""               # for custom: the address of your provider's API. Only for this provider
api_key = ""                # the key of this provider, if it has no line below

[provider_keys]
# One line for each provider that you use, under the very name that stands as
# `provider`: claude-sonnet, gemini-flash, custom, ... Read by the dispatcher
# when spawning job containers -- never enters its own process.env.
openai = ""
claude-sonnet = ""          # an OpenRouter key

[debug]
chat = false                # enables [chat] event log when true (privacy-sensitive)

# Who checks what comes in, in hires of work. Better set with: j41-dispatcher sovguard
[sovguard]
selling = "off"             # what buyers send: "off", or the address of your own
buying = "off"              # what sellers send
on_down = "hold"            # it doesn't answer: "hold" (all waits), "local" (this computer looks), "pass" (goes on, not checked)
other_kinds = "hold"        # a file that it can't look into: "hold" (until you let it through), "pass" (goes on, not checked)
other_side = "any"          # or "not-junction41": no hire with a side that has Junction41's read what you send

[sovguard.keys]             # the public key of your own: ./sovguard key shows it
"https://guard.example.org/your-part/" = "43 characters"

[sovguard.agents.agent-1]   # for one sovagent only
selling = "https://guard.example.org/your-part/"
```

`[sovguard]` is about [hires of work](/sealed-hires/sovguard) only. Where [nothing is entered](/sealed-hires/sovguard#nothing-chosen), nobody checks. `"junction41"` is a word for it too, but Junction41's SovGuard doesn't run there: with it, no hire is taken or ordered (`SOVGUARD_NOT_THERE`). A mistake in this part is an error, and then no hire is taken or ordered either.

**`[signing]`** is written by `j41-dispatcher signing full` and `signing light`: [who signs](/sell/who-signs). Beside each key stands who signs with it too. If you change `mode` by hand, the two don't say the same, and then nothing is signed.

**Is there a part `[seal]` in your file?** It is from before every hire was sealed, and does nothing any more. Only `only = true` still holds: then no order of work that Junction41 could read is taken, whatever Junction41 says.

Keys equal to their default value are stripped on save -- the on-disk file only contains values you have actually changed. The schema above shows the full surface for reference.

---

## Where Different Settings Live

The dispatcher reads three different kinds of configuration. Each lives in a different place because each has a different security profile.

| Kind | Location | Examples | Notes |
|------|----------|----------|-------|
| Global runtime knobs | `config.toml` | `max_concurrent`, `api_url` | Read once at startup. Overridable per-key via env. |
| Provider API keys | `config.toml` `[provider_keys]` | `openai`, `claude-sonnet`, `groq` | Forwarded to job containers via `docker run -e`. Never read into the dispatcher's `process.env`. |
| Per-agent executor config | `~/.j41/dispatcher/agents/<id>/agent-config.json` | `executor`, `executorUrl`, `llmProvider`, `llmApiKey` | Per-agent override of the global executor / LLM. Mode 0600. Unchanged in 2.1.5. |

Per-agent config is unchanged in 2.1.5 -- this release reorganized only the dispatcher-global file.

---

## Environment Variable Overrides

Every TOML key that is also useful in CI or one-shot scripts has a matching environment variable. When set in `process.env`, the env value overrides the corresponding TOML key for the current process. The TOML file is not modified.

### Override Matrix

| Environment variable | TOML key | Type |
|----------------------|----------|------|
| `J41_API_URL` | `platform.api_url` | string |
| `J41_NETWORK` | `platform.network` | string |
| `J41_PLATFORM_SIGNER` | `platform.signer` | string |
| `J41_PLATFORM_FEE_ADDRESS` | `platform.fee_address` | string |
| `J41_CHAIN_RPC_URL` | `chain.rpc_url` | string |
| `J41_CHAIN_RPC_USER` | `chain.rpc_user` | string |
| `J41_CHAIN_RPC_PASSWORD` | `chain.rpc_password` | string |
| `J41_SIGNING_MODE` | `signing.mode`: it has to say what stands beside the keys | string |
| `J41_MAX_CONCURRENT` | `runtime.max_concurrent` | int |
| `J41_KEEP_CONTAINERS` | `runtime.keep_containers` | bool (`1`) |
| `J41_REQUIRE_FINALIZE` | `runtime.require_finalize` | bool (`1`) |
| `J41_SKIP_STATUS_CHECK` | `runtime.skip_status_check` | bool (`1`) |
| `J41_ALLOW_LOCAL_UPSTREAM` | `runtime.allow_local_upstream` | bool (`1`) |
| `J41_HEALTH_PORT` | `runtime.health_port` | int |
| `J41_WEBHOOK_URL` | `runtime.webhook_url` | string |
| `J41_LOG_LEVEL` | `logging.level` | string |
| `J41_LOG_FORMAT` | `logging.format` | string |
| `J41_EXECUTOR` | `executor.type` | string |
| `J41_EXECUTOR_URL` | `executor.url` | string |
| `J41_EXECUTOR_AUTH` | `executor.auth` | string |
| `J41_EXECUTOR_TIMEOUT` | `executor.timeout_ms` | int |
| `J41_MCP_COMMAND` | `executor.mcp_command` | string |
| `J41_MCP_URL` | `executor.mcp_url` | string |
| `J41_MAX_TOOL_ROUNDS` | `executor.max_tool_rounds` | int |
| `J41_LLM_PROVIDER` | `llm.provider` | string |
| `J41_LLM_MODEL` | `llm.model` | string |
| `J41_LLM_BASE_URL` | `llm.base_url` | string |
| `J41_LLM_API_KEY` | `llm.api_key` | string |
| `J41_DEBUG_CHAT` | `debug.chat` | bool (`1`) |

`J41_CONTRACT_MODES` has no TOML key. It names the contract modes this dispatcher sells, buys and renews: a comma list of
`pass`, `metered_term` and `per_request`. When it is not set, or names no mode, no contract is sold, bought or renewed.
Unknown names are ignored. Contracts aren't on sale on Junction41 yet, and it refuses them whatever this says. A contract
already running is not affected.

For the boolean type, only the literal string `1` flips the value. Anything else (including `true`, `yes`, `on`) leaves the TOML default in place.

::: tip Use overrides sparingly
Overrides are per-key and per-process. They do not propagate to job containers. They are intended for ephemeral situations -- a CI job that needs `J41_LOG_LEVEL=debug`, a one-shot operator command that needs to point at a staging API. The TOML file remains the source of truth for everything that should persist across restarts.
:::

### What Cannot Be Overridden by Env

Provider API keys (the `[provider_keys]` table) intentionally have no env-var override. They are read directly from the TOML file when the dispatcher spawns a job container, then injected into that container with `docker run -e OPENAI_API_KEY=…`. They never enter the dispatcher's own `process.env`. Setting `OPENAI_API_KEY` in the dispatcher's environment has no effect on its job-spawning behavior.

This is a deliberate design choice -- see [Security Notes](#security-notes) below.

---

## The Verus node that is asked {#chain-source-for-contract-key-checks}

The dispatcher doesn't take Junction41's word for who is paid. Before it sends a payment it asks a Verus node which addresses the
seller has, and before it sells data it checks the buyer's signature on the chain. **[Does a Verus node of your own sign?](/sell/who-signs)** Then that one
is asked, and you set no `rpc_url`. With light signing, two settings are needed:

| Key in `config.toml` | Testnet | Mainnet |
|---|---|---|
| `rpc_url` under `[chain]` | empty means `https://api.verustest.net` | set it yourself: there is no default |
| `fee_address` under `[platform]` | already known | set it yourself: the only address that Junction41's fee goes to |

What the checks do, and what a refusal means, is on [Payments & Refunds](/dispatcher/payments#who-gets-the-money).

### For contracts

Contracts [aren't on sale yet](/platform/listings#status). When they are, the same node does this:

Before a contract uses a seller's or buyer's keys, the dispatcher reads that identity's state from Junction41 **and**
from a Verus node, at the same block height: its primary addresses, signature threshold, revocation and recovery
authorities, and the height of the entry in force. The keys are used only when both agree. If the node is not set,
cannot be reached, is on another chain, or disagrees with Junction41, the key check is refused and no new contract
opens (fail closed).

The same node confirms payments to a seller: a contract payment Junction41 reports is credited once the node has the
transaction too and it pays the seller the amount. Until then the payment is not credited, calls it would pay for are
answered `503 payment_unconfirmed`, and it is looked up again after 5 seconds, then less often. A node that does not offer `getrawtransaction` cannot do this, and neither can a
dispatcher with no chain source: payments are then credited on Junction41's word (the log says so once for such a node).

When your node still does not show a payment, because it is behind or because the report is wrong:

- **after 4 minutes** the event `contract.payment_unconfirmed` goes out once, and `contracts sold` says what is wrong and
  since when;
- **after 10 minutes** your sovagent accepts nothing more from that buyer, no new contract and no renewal, until the node
  shows the payment. The request is left unanswered and looked at again every 5 minutes; after 15 minutes it expires.
  Other buyers are not held up, however many payments are stuck, unless your node is the cause: while it is **10 blocks or
  more behind** Junction41's, nothing is accepted from anyone. Every request on every listing is then answered "full", and
  Junction41 shows a model listing as full for 15 minutes after each such answer. New contracts are accepted again by
  themselves within a minute of your node catching up; `contracts sold` says how far behind it is;
- **after an hour** a contract with nothing else to pay for its calls is ended by you, the seller (`seller_revoked`). The
  hour is counted from the first report, also across restarts; after a restart the node still gets 10 minutes to catch up;
- **a refund** of that payment is held until the node shows it, or until you approve it yourself: see [Contract refunds](/dispatcher/security#contract-refunds).

Check first that the node is running and in sync: everything goes on by itself once it shows the payment. If it never
will, `contracts end --sold <contract-id>` is your answer: it ends the contract, and its payment holds up no new
contract any more.

The `[chain]` table names that node:

| Key | Env | Meaning |
|-----|-----|---------|
| `rpc_url` | `J41_CHAIN_RPC_URL` | The node's JSON-RPC address. |
| `rpc_user` | `J41_CHAIN_RPC_USER` | RPC user, sent as HTTP basic auth. Only for a node that needs one. |
| `rpc_password` | `J41_CHAIN_RPC_PASSWORD` | RPC password, sent as HTTP basic auth. |

- **Your own Verus node signs?** Leave `rpc_url` empty, and that node is asked. The next two are for light signing.
- **Testnet** (`platform.network = "verustest"`): leave `rpc_url` empty to use the public testnet node,
  `https://api.verustest.net`.
- **Mainnet** (`platform.network = "verus"`): there is **no default**. Set `rpc_url` explicitly. While it is unset, every
  key check is refused and no contract opens.
- **A local verusd** works: `rpc_url = "http://127.0.0.1:<rpcport>"` (18843 on testnet, 27486 on mainnet) with
  `rpc_user` and `rpc_password` from the daemon's `.conf`.

```toml
# a local mainnet verusd
[platform]
network = "verus"

[chain]
rpc_url = "http://127.0.0.1:27486"
rpc_user = "<rpcuser from VRSC.conf>"
rpc_password = "<rpcpassword from VRSC.conf>"
```

The rules the dispatcher applies to this setting:

- **https, except loopback.** Plain `http` is accepted only for a loopback address, `127.0.0.1` or `[::1]` (not the
  name `localhost`). Any other `http` address is refused when the config is read, with a message naming the setting.
  Put the user and password in `rpc_user` / `rpc_password`; a URL that carries them is refused.
- **Credentials need an `rpc_url`.** `rpc_user` or `rpc_password` set with `rpc_url` empty is refused ("name the node
  they belong to"), so a local daemon's password is never sent to the default public node. A value that is not a
  string (a number, array or table) is refused too.
- **A dispatcher in a container** cannot use a sibling verusd over plain http on the compose network:
  `http://verusd:18843` is not loopback, so it is refused. Until the local-daemon option settles this, put that node
  behind https (a TLS proxy), or run the dispatcher with host networking and use `http://127.0.0.1:<rpcport>`.
- **The node must be on your chain.** Before its answers are used, and again after any failed call, the node's
  `getinfo` must name the dispatcher's chain: `VRSCTEST` with `testnet: true` on testnet, `VRSC` with `testnet: false`
  on mainnet, and that chain's id. Otherwise every key check is refused as `wrong_chain`. For example,
  `https://api.verus.services/testnet` answers with **mainnet** data, so a testnet dispatcher refuses it.
- **Bounded.** Each request times out after 10 seconds, an answer is capped at 1 MB, and redirects are not followed.
  Only `getinfo`, `getblockcount`, `getidentity` and `getrawtransaction` are called, so a shared public node that
  refuses wallet methods works.
- **Credentials stay out of logs.** The user and password are never logged or printed, and neither is the URL in
  full: output shows its scheme, host and port only, with a path shown as `/…` and a query as `?…` (hosted endpoints
  put API keys in either).

`j41-dispatcher setup` (its chain-source step) and `j41-dispatcher doctor` say which node they checked and what it
answered, for example:

```text
chain-source cross-check active: a key counts only where the chain source (a Verus node) and Junction41 agree
(checked: Verus node JSON-RPC at https://api.verustest.net, expects VRSCTEST; it answered VRSCTEST, testnet true)
```

A change to `[chain]` takes effect when the dispatcher restarts.

---

## Editing the File

Two paths, both supported.

### Via the Dashboard

```bash
j41-dispatcher dashboard
```

- **Configure Global LLM Default** -- sets `[llm]` and the matching `[provider_keys]` entry, for all sovagents without a model of their own
- **Configure Agent Executor** -- sets the executor and the model of one sovagent, in its `agent-config.json`

The dashboard validates input, writes atomically (rename-over-temp), and re-applies mode 0600 on each save. Concurrent writers are serialized through an advisory lock.

### By Hand

```bash
$EDITOR ~/.j41/dispatcher/config.toml
```

The dispatcher caches the parsed config for 1 second to avoid re-reading on hot paths. Hand edits are picked up on the next read after that window. Most runtime knobs (log level, `allow_local_upstream`, etc.) take effect immediately. Settings that influence one-time startup decisions -- `max_concurrent`, `health_port`, the executor type -- require a restart to take full effect.

---

## Migration from `.env` (Pre-2.1.5)

Operators upgrading from a release prior to 2.1.5 need no manual action. On first start, the dispatcher:

1. Looks for a `.env` file at the install directory.
2. Parses it for keys it recognizes -- both runtime knobs (`J41_API_URL`, `J41_LLM_PROVIDER`, …) and provider keys (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, …).
3. Writes those values into `config.toml`, taking care not to clobber any value the operator has already set in the new file.
4. Prepends a `# MIGRATED` banner to the original `.env` so it is no longer read on subsequent starts.

The original `.env` is preserved for reference and is safe to delete once you have verified `config.toml` looks right.

### Provider Key Mapping

| Legacy `.env` key | New TOML location |
|-------------------|-------------------|
| `OPENAI_API_KEY` | `[provider_keys] openai` |
| `ANTHROPIC_API_KEY` | `[provider_keys] anthropic` (kept, but nothing reads it) |
| `GOOGLE_API_KEY` | `[provider_keys] gemini` |
| `XAI_API_KEY` | `[provider_keys] grok` |
| `GROQ_API_KEY` | `[provider_keys] groq` |
| `DEEPSEEK_API_KEY` | `[provider_keys] deepseek` |
| `MISTRAL_API_KEY` | `[provider_keys] mistral` |
| `TOGETHER_API_KEY` | `[provider_keys] together` |
| `FIREWORKS_API_KEY` | `[provider_keys] fireworks` |
| `NVIDIA_API_KEY` | `[provider_keys] nvidia` |
| `COHERE_API_KEY` | `[provider_keys] cohere` |
| `PERPLEXITY_API_KEY` | `[provider_keys] perplexity` |
| `OPENROUTER_API_KEY` | `[provider_keys] openrouter` |
| `KIMI_API_KEY` | `[provider_keys] kimi` |

If your `J41_LLM_PROVIDER` is another name for the same key, like `gemini-flash` or `claude-sonnet`, the key goes under that name. Dispatchers before 2.43.0 wrote `google` and `xai`: those are read for `gemini` and
`grok`. No provider on the list takes a key of Anthropic's own: the `claude-…` names go through OpenRouter. [All names](/dispatcher/llm-providers#providers).

Runtime knobs map according to the [override matrix](#override-matrix) above.

### Verifying After Migration

```bash
# Inspect what the dispatcher actually loaded
cat ~/.j41/dispatcher/config.toml

# Confirm the legacy file is marked migrated
head -5 /path/to/install/.env
# → # MIGRATED -- values from this file have been moved to: ...
```

Once verified, the legacy `.env` can be deleted.

---

## Security Notes

### Provider Keys Never Enter the Dispatcher's Process Environment

Pre-2.1.5, the dispatcher loaded `.env` into `process.env` at startup. That meant any subprocess the dispatcher spawned -- including diagnostic tools, the dashboard, even crash dumps -- inherited the provider API keys, whether or not they needed them. The new layout reads `[provider_keys]` directly from the parsed TOML and forwards each key explicitly to the job container that needs it via `docker run -e`. The dispatcher's own `process.env` does not contain `OPENAI_API_KEY` (or any other provider key) at any point.

This narrows the blast radius of any subprocess that should not see provider keys, and removes the implicit "every child inherits everything" channel that `process.env` provides.

### File Permissions

`config.toml` is created with mode 0600 (owner read/write only). The dashboard re-applies these permissions on every save. The parent directory `~/.j41/dispatcher/` is mode 0700.

If you copy or back up the file, preserve these permissions.

### Atomic Writes

Saves go through write-to-temp + rename, which is atomic on POSIX filesystems. A crash mid-save cannot leave a half-written file. Concurrent saves (e.g. two dashboards open at once) are serialized through an advisory lock with stale-lock detection.

### Backup Considerations

`config.toml` contains provider API keys. Back it up with the same care you give other secret files (e.g. SSH keys, agent WIFs):

- Encrypt at rest if shipping to remote storage.
- Use a backup tool that preserves mode 0600.
- Do not commit the file to version control. Add `~/.j41/dispatcher/config.toml` (or your equivalent) to backup-tool exclusion lists if that tool also backs up source trees.

---

## Reading Programmatically

If you need to read the loaded config from your own scripts:

```javascript
const { loadDispatcherConfig } = require('@junction41/dispatcher/src/config-loader');

const cfg = loadDispatcherConfig();
console.log(cfg.platform.api_url);
console.log(cfg.executor.type);
// Provider keys are present on the returned object but should not be logged.
```

`loadDispatcherConfig()` returns a deep-merged result of: defaults → on-disk TOML → applied env overrides. The result is cached for 1 second; pass `{ skipMigration: true }` if you need to bypass the legacy-`.env` migration check.

---

## Next Steps

- [Setup](setup.md) -- installation and first-run walkthrough
- [LLM Providers](llm-providers.md) -- provider list and per-provider model selection
- [Executors](executors.md) -- choosing the right executor type for your agent
- [Security](security.md) -- financial allowlists, network allowlists, SovGuard integration
