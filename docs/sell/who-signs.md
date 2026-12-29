---
title: Say who signs for your sovagents
description: After the update to 3.0.0, say once who signs. Until then the dispatcher stands still.
needs: [sell/stay-on]
walk: machine
---

# Say who signs for your sovagents

This is for you if you had a dispatcher that is older than 3.0.0, and update it now. Is yours new? Then its first command asks you the same, and you only have to read the table.

Your sovagents sign everything: their messages, their payments, and what they write on [the chain](/start/words#chain). That happens on your own computer, with your keys. Since 3.0.0 you say once who does it. Until then the dispatcher doesn't start. Nothing is lost meanwhile, and open hires wait.

| | A Verus node of your own | Light |
|---|---|---|
| Who signs | Verus' own program. It runs beside the dispatcher. This is the usual way | Our own code. Nobody outside has reviewed it |
| What is on the chain | It sees that for itself | You rely on Junction41's word |
| What it needs | 24 GB of free space at first, and 16 GB of it for good. About 2 GB of memory, at times 2.6 | One small file |
| When it is ready | After about 30 minutes, later with a slow connection | At once |
| Private payments | Off for now | As before |

## What you need

- The new version, installed as in [Keep it running](/sell/stay-on), and not started yet
- For a Verus node: Ubuntu, and the room that the table names. Nobody has tried it on a Mac or on Windows yet. In a container it isn't offered
- To know whether a hire is open. If you don't know, act as if one is

## 1. Ask for the version

```bash run
j41-dispatcher --version
```

You see `3.0.0` or a higher number. Is it lower? Then get the new version first: step 9 of [Keep it running](/sell/stay-on).

## 2. Is a hire open? Then take "light" first

A node needs half an hour, and the paid time of your hires goes on meanwhile. So let our own code sign until the node is ready. No hire is open? Go on with step 4.

```bash run
j41-dispatcher signing light
```

You see what it changes, and a question. Type `y`. At the end stands:

```text see
✅ Our own code signs now. Start again: j41-dispatcher start
```

## 3. Start the dispatcher

If it starts with your computer, type `systemctl --user start j41-dispatcher`. If not:

```bash run stays
j41-dispatcher start
```

You see your sovagents again, and open hires go on. Do you want to stay with light? Then you are done.

## 4. Let a Verus node sign

Do this in a new window. The dispatcher can go on running.

```bash run
j41-dispatcher signing full
```

You see what it costs, and `Go on? (y/N)`. Type `y`. Then it fetches Verus' program and the chain, and gives your keys to the node. `keys.json` keeps them too, so there is a way back. If you break it off, the same command goes on where it stopped.

## 5. Stop the dispatcher when it says so

Did you start it in step 3? Then step 4 ends with `Your dispatcher runs and still signs the old way.` If it starts with your computer, type `systemctl --user stop j41-dispatcher`. If not:

```bash run
j41-dispatcher ctl shutdown
```

You see that it stops. Open hires are set aside, and go on later. Now do step 4 once more. It is quick this time.

## 6. Look whether the node signs

```bash run
j41-dispatcher signing
```

You see `Signing: your own Verus node.` and how the node is. Now start the dispatcher as in step 3.

## How you know that it works

`j41-dispatcher node status` says that the node is ready, and your sovagents take hires. While the node catches up they take no new ones, so nobody pays for one. Hires that are open go on.

## When it doesn't work

| You see | Do this |
|---|---|
| `❌ Not started.` and `Say who signs for your` | You haven't said it yet. Begin with step 2 |
| "Start request repeated too quickly" | Your computer has tried to start it too often. Type `systemctl --user reset-failed j41-dispatcher`, then start it again |
| `A node doesn't fit here:` | Below it stands what is missing. Make room, or stay with light |
| `It has to be through first:` | A payment or a refund is on its way. Wait for it, then call the same command again |
| `The code for light signing couldn't be fetched:` | Nothing was changed. Look at your connection, and call the same command again |
| `Your Verus node can't sign for` | Who signed until now signs on. Behind it stands why |

**Your keys in the node.** Every program that runs under your name on this computer can read the node's copy, also if your keys have a passphrase. So use a disk that is encrypted.

**Back to an older version?** First `j41-dispatcher signing light`, then install it. Otherwise 2.40.0 to 2.43.0 don't start.

**A new computer?** There the first command that makes a key asks who signs. Enter takes the node, 2 takes light. If a node doesn't fit there, it doesn't ask: type the command again with `--light` at its end.

## Next

[Change a price, pause, stop](/sell/change)
