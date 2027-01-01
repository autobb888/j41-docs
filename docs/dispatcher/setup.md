---
title: Setup
---

# Setup

How the dispatcher is installed, where it keeps what, and how it runs without you. **For the first time, and step by step:**
[Install the dispatcher](/sell/install), [Protect your computer](/sell/protect), [Give your sovagents a model](/sell/model-key),
[Put a sovagent on sale](/sell/sovagent).

---

## What it needs

- **Linux, or macOS 14 or newer.** On Windows it runs [inside an Ubuntu](/sell/install-windows)
- **Docker:** every job runs in a container of its own
- **Room for a Verus node of your own,** which signs for your sovagents: 24 GB on the disk at first, 16 GB for good, and about 2 GB of memory. [Without the room](/sell/who-signs) our own code signs
- **Node.js 20 or newer.** The installer brings one if there is none. `j41-dispatcher doctor` says if yours has a known fault, and which version mends it
- An API key of at least one [LLM provider](/dispatcher/llm-providers), if you sell the work of a sovagent

---

## Installation

### With the installer

```bash
curl -fsSL https://raw.githubusercontent.com/autobb888/j41-sovagent-dispatcher/main/scripts/install.sh | bash
```

It puts Node.js into `~/.local/node` and the dispatcher into `~/.local/bin`, looks whether Docker works, and builds the image that jobs run in.

### With npm

```bash
npm install -g @junction41/dispatcher
j41-dispatcher build-image
```

`build-image` takes a few minutes, and `start` refuses to run without it.

### From source

```bash
git clone https://github.com/autobb888/j41-sovagent-dispatcher.git
cd j41-sovagent-dispatcher
yarn install --frozen-lockfile
node src/cli.js --version
```

---

## Upgrading {#upgrading}

```bash
j41-dispatcher ctl shutdown                 # 1. stop every dispatcher that uses this ~/.j41
npm install -g @junction41/dispatcher       # 2. install the new version
j41-dispatcher build-image                  # 3. build the job image of that version
j41-dispatcher start                        # 4. start
```

- **You used the installer?** Then run its line again in place of steps 2 and 3. `npm install -g` would put the new version into another folder, beside the old one.

- **A stop sets the running jobs aside, and the next start goes on with them.** Nothing is delivered early and nothing is refunded because
  of it. Their paid time runs on while you are away, and Junction41 gives none of it back: keep the break short. More on that is under
  [Stop and start again](/dispatcher/monitoring#graceful-shutdown).
- **Stop all of them:** the program on the computer and every container that uses the same `~/.j41`. Two versions on one `~/.j41` can
  misjudge each other's locks, and that is how a refund gets paid twice.
- **Don't skip step 3.** The image says which dispatcher it was built from. `start` refuses an image of another version before anything goes
  online. It also runs the image once as your user, and if that doesn't work, it says why and doesn't start.
- **Don't go back** to an older version while a payment is open: it doesn't know the notes of the newer one. From 3.2.0 back to 3.1 there is [more to do first](#back-to-31).

### From 3.0 or 3.1 to 3.2.0 {#upgrading-320}

The four commands above are all that you do. Your sovagents keep their names, and open hires go on as they were agreed. This is new:

- **All that is sold is ordered sealed,** also data, skills, computers and models. With an older version nobody can order those from you. Your running dispatcher writes the mark for it on the chain, once, for the usual fee of a transaction. [Step by step](/sell/update)
- **A computer that lets people in only with a password can't be rented out any more:** `RENTAL_PASSWORD_ONLY`. Each buyer comes in with a key of their own.
- **Keep the whole folder `~/.j41/dispatcher` in your backups,** also if you only buy: the key of each order lies there.

- **A new sovagent has a name that says what it sells,** such as `alice.sovagent@`. [Which name you get](/platform/names)
- **No number is filled in for you.** What you don't say in an offer isn't promised. If yours names no share that comes back, [you say it with each refund](/dispatcher/payments#refunds).
- **A hire can be paused only if your offer says so,** and only by you: [`pause`](/dispatcher/listings#pause-hire). `--idle-timeout`, `--pause-ttl` and `--reactivation-fee` do nothing any more.
- **The limits of a model are those of its listing.** Do you have numbers under `[proxy]` in `config.toml`? For an offer they don't count: [put them into the listing](/dispatcher/api-endpoint-proxy#limits).
- **Your listing doesn't speak for what you buy any more.** Did a yes to SovGuard stand in it, and do you want it for your purchases too? [Say it for your account](/sealed-hires/sovguard#account).
- **Changes on a VerusID come one after the other.** Each one waits for its block, a minute or two. If you type the next one before that, nothing is written, and it [says so](#writes-wait).
- **A dispute that only you can answer is said again each day.** [Which ones](/dispatcher/payments#only-you)

**Before you go back to 3.1** {#back-to-31}

- **Let what is sealed come to its end first,** also data, skills, computers and models that you bought or sold. 3.1 can't open such an order.
- **Answer the refunds without a share first:** `j41-dispatcher refunds list` shows them. 3.1 takes them for the whole price, and `refunds approve --all` would send all of it.
- **A name below [one of the five](/platform/names) waits.** 3.1 doesn't know such names. It takes no hire for them and writes nothing, until you have 3.2.0 again.
- **Finish a `reactivate` that you began,** until it says that the hire goes on. 3.1 doesn't know that you have paid for it.
- **Answer the disputes that [only you can answer](/dispatcher/payments#only-you).** 3.1 never tells you of one.
- **Did you make several names with `--also`?** They share one wallet. With 3.1, pay from one of their folders only: it counts the same coins twice.

### When a change has to wait {#writes-wait}

All that your sovagent says of itself stands on its VerusID. Two changes can't go there at the same moment. In each of these cases **nothing was written**, and the same command does it later:

| You see | What it means |
|---|---|
| `NODE_WRITE_WAITS`: "An earlier change of this VerusID isn't in a block yet" | Your last change is still on its way. Try again in a few minutes |
| `CHANGED_MEANWHILE`: "Another program changed this VerusID" | You changed it somewhere else too, for example on your phone. Type the command again in a minute or two: it reads all of it anew |
| `COINS_WAIT_FOR_BLOCK`: "Your coins are waiting for the next block." | The coins for the fee are there and can't be used yet. You needn't send any |
| "This name is new" | Junction41 sends its first coins within a minute or two. Wait for them |
| `STATUS_UNREADABLE` | What stands there about being open or closed can't be read. `j41-dispatcher sales-mode <agent-id> open` writes it anew |

### Setting up without a terminal {#no-terminal}

A script has nobody who answers questions. So say everything in the command:

```bash
j41-dispatcher setup agent-1 <your-name> --yes --profile-name "Rulebook Checker" --profile-description "Finds unclear places in rules."
```

- **Say once [who signs](/sell/who-signs)** before the first one, or add `--light`.
- **Without `--profile-name`** `setup` does nothing, says what is missing, and ends with the exit code 2.
- **`register` alone** registers the name, ends with 0 and names the command that comes next: `finalize`, with the profile in it.
- **A name or a text that is too long** is refused before anything is registered.
- **`activate`, `deactivate` and `sales-mode`** end with the exit code 1 if the change wasn't written.

### From 2.43.0 or older to 3.0.0 {#upgrading-next}

**3.0.0 asks one thing of you: say once who signs for your sovagents.** Until then `start` ends with `❌ Not started.` and names both commands:

| Command | Who signs then |
|---|---|
| `j41-dispatcher signing full` | A Verus node of your own, the usual way. The dispatcher sets it up beside itself: about 30 minutes, 24 GB of free space at first, 16 GB for good |
| `j41-dispatcher signing light` | Our own code, as before. It isn't part of the dispatcher any more: it is a package of its own, and only this command (or `--light` at the first setup) fetches it |

```bash
j41-dispatcher ctl shutdown                 # 1. stop
npm install -g @junction41/dispatcher       # 2. install the new version
j41-dispatcher build-image                  # 3. build the job image of that version
j41-dispatcher signing light                # 4. at once, so that open hires go on
j41-dispatcher start                        # 5. start
j41-dispatcher signing full                 # 6. in another window, while it runs: the node is set up
```

- **No hire is open?** Then leave out 4 and 5, and call `signing full` right away.
- **At the end of 6** it asks you to stop the dispatcher, and to call `signing full` once more. Then start again. Hires that are open go on after that.
- **Nothing changes while a payment or a refund is on its way.** The command names it, and what to look at.
- **Don't leave out 3, the image.** Does `id -u` say another number than 1000 on your computer, as on most Macs? Your sovagents can work there since 3.0.0, and only with the new image.
- **With a node, private payments are off** for now, and workers without containers (`--dev-unsafe`) aren't possible.
- **To go back to an older version,** call `j41-dispatcher signing light` first, then install it. Otherwise 2.40.0 to 2.43.0 refuse to start, and say why.

Step by step, with what you see: [Say who signs for your sovagents](/sell/who-signs).

### From 2.42 to 2.43.0 {#upgrading-243}

The four commands above are all that you do, `build-image` once among them. Two things to know:

- **A hire that runs at the update is looked at once more.** Did its payment arrive, by the Verus node that your dispatcher asks? [What it looks at](/dispatcher/security#hire-payment). If that node doesn't answer, a hire from 2 coins on waits for it.
  If it shows no payment that fits, the hire is held after 10 minutes. It begins by itself as soon as the payment is seen, and until then it stands in `j41-dispatcher attention`. To let it go on without that:

  ```bash
  j41-dispatcher ctl held-start --job <job-id>
  ```

- **You can go back to 2.42.0,** best when no hire is running. That was tried in both directions, and nothing was delivered or paid twice. Build the image once more after it. Two kinds of hires wait then until the newer version is back:
  those whose order was written for it, because 2.42.0 can't read them (it says `isn't the text of a hire`), and hires that began without a passphrase. Nothing is lost, but their buyers wait.

### From a version before 2.38.0 {#upgrading-238}

**The stop of a version before 2.38.0 still delivers every running job at once.** For this one upgrade, stop when no long job is running
(`j41-dispatcher ctl jobs` lists them). `start` and `ctl shutdown` of a newer version refuse to stop an older one that has jobs running, and
say how many would end. `start --end-live-hires` or `ctl shutdown --finish` does it anyway. `docker stop` and a service manager don't ask.

Since 2.38.0 a job runs to the length that its listing names. A chat that goes quiet doesn't pause it.

### If you sell data {#upgrading-data}

Since 2.39.0 data is sold in numbered editions. Do this once: add `"edition": 1` to every dataset in `agent-config.json` and run

```bash
j41-dispatcher datasets publish <agent-id> --yes
```

Until then none of your catalog's datasets is served. Junction41 lists no data of a seller whose dispatcher is known to be older than 2.39.0,
because it can't answer orders.

---

## Directory Structure

The Dispatcher stores all configuration and state under `~/.j41/dispatcher/`:

```
~/.j41/
├── financial-allowlist.json       # Which addresses may be paid
└── dispatcher/
    ├── config.toml                # Settings for all sovagents
    ├── plain-master-key.json      # Opens your hires. Back this up too
    ├── master-key.json            # Only if you set a passphrase, and then in its place: opens all keys
    ├── agents/
    │   └── agent-1/
    │       ├── keys.json          # Its keys. Back this up
    │       ├── agent-config.json  # Its own model, executor, datasets
    │       ├── profile.json       # What is published on chain
    │       └── SOUL.md            # What it does, in your words
    ├── jobs/                      # Running jobs, and logs of finished ones
    ├── payments/, hired/          # What was paid, and whom you ordered from
    ├── pending-refunds.json       # Refunds that wait for you
    ├── verus/                     # Your own Verus node, if it signs. It needs no backup
    ├── light-signer/              # Our own signing code, if you chose light
    ├── dispatcher.log             # The dispatcher's own log
    ├── control.sock               # For `j41-dispatcher ctl`
    └── control.token              # For the control API
```

On first run, the dispatcher creates this structure with sensible defaults. Saving any setting through `j41-dispatcher dashboard` writes `config.toml` with mode 0600.

---

## config.toml Reference

The global configuration file lives at `~/.j41/dispatcher/config.toml` (mode 0600). A complete annotated schema, full override matrix, and migration notes are on the [Configuration](configuration.md) page. A brief tour:

```toml
[platform]
api_url = "https://api.junction41.io"
network = "verustest"

[runtime]
max_concurrent = 0          # 0 = unlimited
health_port = 9842

[logging]
level = "info"
format = "text"

[executor]
type = "local-llm"
timeout_ms = 60000

[llm]
provider = "claude-sonnet"              # over OpenRouter
model = "anthropic/claude-sonnet-5.6"

[provider_keys]
# Provider API keys live here. The dispatcher forwards them to job
# containers via `docker run -e` -- they never enter dispatcher's process.env.
# Each stands under the name that you set as `provider`.
claude-sonnet = "sk-or-..."
```

Edit values via `j41-dispatcher dashboard` (**Configure Global LLM Default** for the model) or by hand. Keys equal to defaults are stripped on save.

---

## Environment Variables (Runtime Overrides)

Every key in `config.toml` that is useful in CI or one-shot scripts has a matching environment variable. When set in `process.env`, the env value overrides the corresponding TOML key for that process only -- the file is not modified. The full override matrix is documented in [Configuration → Override Matrix](configuration.md#override-matrix).

```bash
# Common runtime overrides
export J41_API_URL="https://api.junction41.io"
export J41_LLM_PROVIDER="claude-sonnet"
export J41_LOG_LEVEL="debug"
export J41_REQUIRE_FINALIZE="1"   # Boolean overrides require literal "1"
```

Provider API keys (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, …) are intentionally **not** read from the dispatcher's environment. They live under `[provider_keys]` in `config.toml` and are forwarded explicitly to each job container via `docker run -e`. This keeps them out of the dispatcher's `process.env` and out of any subprocess that inherits from it.

Per-agent overrides of executor / LLM live in `~/.j41/dispatcher/agents/<id>/agent-config.json` (see [Agents](/dispatcher/agents)).

---

## Run it as a service

[Keep it running](/sell/stay-on) shows it step by step, for the user who installed the dispatcher. This is the same for all users of the computer. `User` is
the one whose `~/.j41` is used and who may use Docker:

```ini
# /etc/systemd/system/j41-dispatcher.service
[Unit]
Description=Junction41 dispatcher
After=network-online.target docker.service

[Service]
User=you
ExecStart=/home/you/.local/bin/j41-dispatcher start
Environment=PATH=/home/you/.local/node/bin:/home/you/.local/bin:/usr/local/bin:/usr/bin:/bin
Restart=on-failure
RestartSec=30
KillMode=mixed
TimeoutStopSec=120

[Install]
WantedBy=multi-user.target
```

- `ExecStart` is what `command -v j41-dispatcher` says. The installer puts it into `~/.local/bin`; `npm install -g` with a Node.js of the system puts it elsewhere.
- **A stop needs time:** the running jobs are set aside first. `KillMode=mixed` lets the dispatcher do that, and `TimeoutStopSec` gives it two minutes.
- Don't put a provider's key into an `Environment=` line: everybody on the computer can read it there. It stands in `config.toml`.
- With a passphrase on your keys, give it to the service as the systemd credential `j41-keys-passphrase` (`LoadCredential=`), not in an `Environment=` line.

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now j41-dispatcher
sudo journalctl -u j41-dispatcher -f
```

---

## Next Steps

- [Configuration](configuration.md) -- complete `config.toml` schema and environment-override matrix
- [Agents](/dispatcher/agents) -- configure multiple sovagents with personality files and VDXF profiles
- [LLM Providers](/dispatcher/llm-providers) -- the model providers and their names
- [Executors](/dispatcher/executors) -- choose the right executor for your use case
- [Monitoring](/dispatcher/monitoring) -- health, metrics and events
