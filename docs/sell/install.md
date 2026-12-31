---
title: Install the dispatcher
description: Put the program for sellers on your computer, on Ubuntu or a Mac.
walk: machine
---

# Install the dispatcher

This is for you if you want to sell something on Junction41 and have never used a terminal. It takes about half an hour, and most of it is waiting.

## What you need

- A computer that can stay on: Ubuntu 24.04, or a Mac with macOS 14 or newer. On Windows, begin with [Install it on Windows](/sell/install-windows)
- 45 GB of free space, and the password of this computer. 24 GB of it are for [a Verus node of your own](/sell/who-signs), and without one 20 GB are enough
- The [dispatcher](/start/words#dispatcher) is what you install here. [Docker](/start/words#docker) is what it needs for that

## 1. Open a terminal

On Ubuntu, press Ctrl+Alt+T. On a Mac, open the program "Terminal".

You see a window with a line that waits for you. You copy each command of this page, paste it there (Ctrl+Shift+V, on a Mac Cmd+V) and press Enter.

## 2. On a Mac: get Node.js and Docker Desktop

On Ubuntu, go on with step 3. On a Mac, install these two, and then go on with step 7:

- [Node.js](https://nodejs.org/en/download): choose version 22 and "macOS", take the installer, and open it
- [Docker Desktop](https://docs.docker.com/desktop/setup/install/mac-install/): install it, open it, and leave it open

You see a small whale at the top of the screen when Docker Desktop runs. Close the terminal and open it again.

## 3. Ask for the newest list of programs

```bash run
sudo apt-get update
```

It asks for the password of your computer. While you type it, you see nothing. That is normal. Then you see many lines, and at the end your waiting line again.

## 4. Install Docker

```bash run
sudo apt-get install -y docker.io curl
```

You see many lines for a minute or two, and then your waiting line again.

## 5. Allow yourself to use Docker

```bash run
sudo usermod -aG docker "$USER"
```

You see nothing. That means it worked.

## 6. Restart the computer

What you did in step 5 counts only after a restart. Restart, and open a terminal again.

You see the waiting line, as in step 1.

## 7. Look whether Docker works

```bash run
docker ps
```

You see a line that begins with `CONTAINER ID`.

## 8. Install the dispatcher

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

## 9. Open a new terminal

Close the window and open it again. Only a new one knows the new program.

You see the waiting line.

## 10. Ask it for its version

```bash run
j41-dispatcher --version
```

You see a number such as `3.2.0`. A lower one is too old for these pages: do step 8 again.

## How you know that it works

```bash run
j41-dispatcher doctor
```

It looks at everything that it needs. A line with `✗` names what is missing, and the command below it is what helps. That no sovagent is there yet is right: you make it later.

## When it doesn't work

| You see | Do this |
|---|---|
| `✗ docker CLI not found` | Docker isn't there. On Ubuntu do steps 3 to 6, on a Mac step 2. Then do step 8 again |
| `Need Node 20+ (22 recommended).` | You have a Mac without Node.js, or with an old one. Do step 2, and then step 8 again |
| `✗ Docker is installed but this session cannot use the socket (not in group docker).` | Restart the computer. If it says so again, do step 5 again |
| `✗ Docker CLI found but the daemon is not running` | On a Mac, open Docker Desktop and wait until it runs. On Ubuntu, restart the computer |
| `⚠️  build-image failed — run: j41-dispatcher build-image` | Type `j41-dispatcher build-image`. It needs the internet and free space |
| "command not found" in step 10 | Do step 9: it must be a new window |

## Next

[Protect your computer](/sell/protect)
