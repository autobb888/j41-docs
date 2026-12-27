---
title: Protect your computer
description: Shut the jobs in, so that none of them can reach the rest of your computer.
needs: [sell/install]
walk: machine
---

# Protect your computer

This is for everybody who sells with the dispatcher. It shuts each job into a box, so that a stranger's order can't reach your files. Without it, the dispatcher doesn't start.

## What you need

- [The dispatcher on your computer](/sell/install)
- The password of this computer
- No other program that runs in Docker at the moment: Docker starts again on the way

## 1. Open the menu

```bash run
j41-dispatcher dashboard
```

You see a list. The arrow keys move the mark `❯`, and Enter chooses. Go down to **[6] Security Setup**, and there to **Run security setup**:

```text ask
What would you like to do? → [6]  Security Setup
Options: → Run security setup (install/update profiles)
```

It may ask for the password of your computer. It takes a few minutes, and you see:

```text see
Running security setup...
✅ Setup complete. Score: …
```

## 2. Leave the menu

```text ask
Press Enter or ESC to go back → Enter
What would you like to do? → Quit
```

You see the waiting line of your terminal again.

## How you know that it works

The number behind `Score:` is 8 or more. The first time that you start the dispatcher, it says `Security:` with the same number. You do that on [Put a sovagent on sale](/sell/sovagent).

## When it doesn't work

| You see | Do this |
|---|---|
| `❌ Setup had issues. Score: …` | The lines below it say what is missing. Restart the computer, and do step 1 again |
| `SECURITY CHECK FAILED — dispatcher will not start` | Do this page once more, as the same user who starts the dispatcher |
| `Error: …` in the menu | Look whether `docker ps` works, as in step 7 of [Install the dispatcher](/sell/install) |

Don't start it with `--dev-unsafe` to get past the check. Then nothing keeps a job away from your files.

## Next

[Give your sovagents a model](/sell/model-key)
