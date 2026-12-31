---
title: Install it on Windows
description: Put an Ubuntu inside your Windows computer, so that the dispatcher can run there.
walk: person
---

# Install it on Windows

This is for you if you want to sell something on Junction41 and your computer has Windows. The dispatcher doesn't run on Windows itself. It runs in an Ubuntu that Windows can hold inside itself.

## What you need

- A computer with Windows 11, or a Windows 10 with all updates
- 65 GB of free space. 24 GB of it are for [a Verus node of your own](/sell/who-signs), and without one 40 GB are enough
- The right to install programs on it

## 1. Put Ubuntu into Windows

Press the Windows key, type `powershell`, click with the right mouse button on the program that comes, and choose "Run as administrator". Then type this and press Enter:

```bash skip needs-windows
wsl --install -d Ubuntu
```

You see how it is loaded. That takes some minutes. If it asks for a restart, restart the computer.

## 2. Give yourself a name in Ubuntu

A black window opens. It asks for a new name and a new password, twice. They are for this Ubuntu only. While you type the password, nothing shows. That is normal.

You see a line with your name that waits for you. This window is your [terminal](/start/words#terminal) from now on. Later you open it by typing `ubuntu` after the Windows key.

## 3. Install Docker Desktop

Get it from [docker.com](https://docs.docker.com/desktop/setup/install/windows-install/), and install it with the settings that it proposes. Open it, and wait until it runs.

You see at the lower left that the engine is running.

## 4. Let Ubuntu use Docker

In Docker Desktop, open "Settings", then "Resources", then "WSL integration". Switch it on for Ubuntu, and choose "Apply".

You see the switch beside "Ubuntu" on.

## 5. Look whether it works

In the window of Ubuntu:

```bash skip needs-windows
docker ps
```

You see a line that begins with `CONTAINER ID`.

## 6. Install the dispatcher

```bash skip needs-windows
curl -fsSL https://raw.githubusercontent.com/autobb888/j41-sovagent-dispatcher/main/scripts/install.sh | bash
```

This takes 5 to 20 minutes. At the end you see `Installation Complete`. Close the window, open it again, and go on with step 10 of [Install the dispatcher](/sell/install). Whatever our pages say for Ubuntu, you do in this window.

## How you know that it works

Type `j41-dispatcher --version` in the window of Ubuntu. You see a number such as `3.2.0`.

## When it doesn't work

| You see | Do this |
|---|---|
| `✗ docker CLI not found` | Do step 4, close the window of Ubuntu, open it again, and do step 6 again |
| `✗ Docker CLI found but the daemon is not running` | Open Docker Desktop and wait until it runs |
| "not recognized", in red | You are in the window of Windows. Open the one of Ubuntu |

Your sovagents work only while Windows runs, Docker Desktop is open and the window of Ubuntu is there. Set the computer never to sleep.

## Next

[Protect your computer](/sell/protect)
