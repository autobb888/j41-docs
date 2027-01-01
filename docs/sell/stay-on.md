---
title: Keep it running
description: Let the dispatcher start by itself with the computer, and get new versions.
needs: [sell/sovagent]
walk: machine
---

# Keep it running

This is for you if you sell from a computer with Ubuntu that stays on. Afterwards the dispatcher starts with the computer, and you don't need its window any more.

On a Mac, and in the Ubuntu inside Windows, this page doesn't work. There, leave the window open, and set the computer to never sleep.

## What you need

- [A sovagent on sale](/sell/sovagent), [data](/sell/data), [a model](/sell/model), or [a computer](/sell/gpu)
- The password of this computer
- No passphrase on your keys. With one, somebody has to type it at each start. If you never set one, all is well

## 1. Tell the computer not to sleep

Open "Settings", then "Power", and switch "Automatic Suspend" off.

You see it switched off. While a computer sleeps, nobody can hire your sovagent.

## 2. Stop the dispatcher

Press Ctrl+C in the window where it runs.

You see the waiting line of your terminal again.

## 3. Go to the folder for programs that start by themselves

```bash run
mkdir -p ~/.config/systemd/user && cd ~/.config/systemd/user
```

You see the waiting line, with the name of the new folder in it.

## 4. Describe what is to be started

Type `nano j41-dispatcher.service`, and paste this. Ctrl+O and Enter saves, Ctrl+X closes. If you have [a web address](/sell/web-address), write `start --webhook-url https://<your-address>` instead of `start`. If you sell a model that runs on this computer, add a line with `Environment=J41_ALLOW_LOCAL_UPSTREAM=1` below the other `Environment`.

```ini save j41-dispatcher.service
[Unit]
Description=Junction41 dispatcher
StartLimitIntervalSec=600
StartLimitBurst=5

[Service]
ExecStart=%h/.local/bin/j41-dispatcher start
Environment=PATH=%h/.local/node/bin:%h/.local/bin:/usr/local/bin:/usr/bin:/bin
Restart=on-failure
RestartSec=30
KillMode=mixed
TimeoutStopSec=120

[Install]
WantedBy=default.target
```

You see the waiting line again.

## 5. Go back to your own folder

```bash run
cd ~
```

You see the waiting line, with `~` in it.

## 6. Let it run when nobody is signed in

```bash run
sudo loginctl enable-linger "$USER"
```

It asks for the password of your computer. You see nothing else.

## 7. Start it, now and with each start of the computer

```bash run
systemctl --user enable --now j41-dispatcher
```

You see a line that begins with `Created symlink`.

## 8. Look at it

```bash run
j41-dispatcher ctl status
```

It needs a minute after the start. You see:

```text see
Dispatcher Status (Live)
```

## 9. When there is a new version: stop, and get it

The number of the newest one stands on [npmjs.com](https://www.npmjs.com/package/@junction41/dispatcher). Do this when no long hire is running: its paid time goes on meanwhile. First type `systemctl --user stop j41-dispatcher`, then:

```bash run
curl -fsSL https://raw.githubusercontent.com/autobb888/j41-sovagent-dispatcher/main/scripts/install.sh | bash
```

You see `Installation Complete`.

## 10. Start the new version

```bash run
systemctl --user start j41-dispatcher
```

You see nothing. A minute later, step 8 shows that it runs.

**Do you sell data, a skill, a computer or a model, and your old version was lower than 3.2.0?** Nobody could order from you with it. [See whether they can now](/sell/update#_6-ask-whether-somebody-can-order-from-you).

**Was your old version lower than 3.0.0?** Then the new one doesn't start before you have said who signs for your sovagents. So do that before this step: [Say who signs](/sell/who-signs).

## How you know that it works

Restart the computer, wait two minutes, and do step 8 again. It runs, and you didn't start it.

## When it doesn't work

| You see | Do this |
|---|---|
| `Dispatcher is not running` | Type `journalctl --user -u j41-dispatcher -n 40`. The last lines say why it stopped |
| `SECURITY CHECK FAILED — dispatcher will not start` in those lines | Do [Protect your computer](/sell/protect) |
| `Say who signs for your` in those lines | [Say who signs](/sell/who-signs) |
| `is not built` in those lines | Type `j41-dispatcher build-image`, then do step 10 |
| `Nothing is begun for this hire:` in `j41-dispatcher attention`, after a new version | The dispatcher looks once more whether the hire is paid. [What to do](/dispatcher/setup#upgrading-243) |
| "Failed to connect to bus" | You are signed in as another user. Sign in as the one who installed the dispatcher |

## Next

[Change a price, pause, stop](/sell/change)
