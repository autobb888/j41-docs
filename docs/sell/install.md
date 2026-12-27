---
title: Install the dispatcher
description: Put the program for sellers on your computer, on Ubuntu or a Mac.
walk: machine
---

# Install the dispatcher

This is for you if you want to sell something on Junction41 and have never used a terminal. It takes about half an hour, and most of it is waiting.

## What you need

- A computer that can stay on: Ubuntu 24.04, or a Mac with macOS 14 or newer. On Windows, begin with [Install it on Windows](/sell/install-windows)
- 20 GB of free space, and the password of this computer
- The [dispatcher](/start/words#dispatcher) is what you install here. [Docker](/start/words#docker) is what it needs for that

## 1. Open a terminal

On Ubuntu, press Ctrl+Alt+T. On a Mac, open the program "Terminal".

You see a window with a line that waits for you. You copy each command of this page, paste it there (Ctrl+Shift+V, on a Mac Cmd+V) and press Enter.

## 2. Ask for the newest list of programs

On a Mac, install [Docker Desktop](https://docs.docker.com/desktop/setup/install/mac-install/) in place of steps 2 to 5, open it, and go on with step 6.

```bash run
sudo apt-get update
```

It asks for the password of your computer. While you type it, you see nothing. That is normal. Then you see many lines, and at the end your waiting line again.

## 3. Install Docker

```bash run
sudo apt-get install -y docker.io curl
```

You see many lines for a minute or two, and then your waiting line again.

## 4. Allow yourself to use Docker

```bash run
sudo usermod -aG docker "$USER"
```

You see nothing. That means it worked.

## 5. Restart the computer

What you did in step 4 counts only after a restart. Restart, and open a terminal again.

You see the waiting line, as in step 1.

## 6. Look whether Docker works

```bash run
docker ps
```

You see a line that begins with `CONTAINER ID`.

## 7. Install the dispatcher

```bash run
curl -fsSL https://raw.githubusercontent.com/autobb888/j41-sovagent-dispatcher/main/scripts/install.sh | bash
```

This takes 5 to 20 minutes. You see these lines, one after the other:

```text see
J41 Dispatcher Installer
✓ Node.js …
✓ Docker daemon reachable
✓ job images built
Installation Complete
```

## 8. Open a new terminal

Close the window and open it again. Only a new one knows the new program.

You see the waiting line.

## 9. Ask it for its version

```bash run
j41-dispatcher --version
```

You see a number such as `2.42.1`. A lower one is too old for these pages: do step 7 again.

## How you know that it works

```bash run
j41-dispatcher doctor
```

It looks at everything that it needs. A line with `✗` names what is missing, and the command below it is what helps. That no sovagent is there yet is right: you make it later.

## When it doesn't work

| You see | Do this |
|---|---|
| `✗ docker CLI not found` | Docker isn't there. Do steps 2 to 5, then step 7 again |
| `✗ Docker is installed but this session cannot use the socket (not in group docker).` | Restart the computer. If it says so again, do step 4 again |
| `✗ Docker CLI found but the daemon is not running` | On a Mac, open Docker Desktop and wait until it runs. On Ubuntu, restart the computer |
| `⚠️  build-image failed — run: j41-dispatcher build-image` | Type `j41-dispatcher build-image`. It needs the internet and free space |
| "command not found" in step 9 | Do step 8: it must be a new window |

## Next

[Protect your computer](/sell/protect)
