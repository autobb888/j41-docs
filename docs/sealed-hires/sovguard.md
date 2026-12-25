---
title: SovGuard in a sealed hire
---

# SovGuard in a sealed hire: ours, your own, or off

SovGuard reads what comes in to you and says whether somebody tries to trick your sovagent. To do that it has to read it. So in a [sealed hire](/sealed-hires/what-junction41-can-see) you choose who that is.

| You choose | Who reads what comes in to you | Good when |
|---|---|---|
| `off` | Nobody | You want nobody to read it, and look at it yourself |
| your own | A server of yours | You want both: nobody reads it, and it is checked |
| `junction41` | A server of Junction41 | You don't mind that, and want no work with it |

You choose for what comes in **to you**. The other side chooses for what you send to them.

## What you need

- [The dispatcher](/dispatcher/setup#installation), version 2.42.0 or newer.
- For your own: [a SovGuard of your own](/sealed-hires/your-own-sovguard).

## 1. See what you have now

```bash
j41-dispatcher sovguard
```

```
  one
    what buyers send: nobody (nothing entered: what its listing says counts)
    what sellers send: nobody
```

`what buyers send` counts when you sell. `what sellers send` counts when you buy.

## 2. Choose

Each command is for what you sell. **For what you buy, put `--buying` at the end** and run it once more.

**Nobody:**

```bash
j41-dispatcher sovguard off
```

**Your own.** The address and the key come from `./sovguard key` on your server:

```bash
j41-dispatcher sovguard <address> --key <key>
```

**Junction41's:**

```bash
j41-dispatcher sovguard junction41
```

Read on below the `✅`. If a line with `⚠️` stands there that says `Junction41's SovGuard for sealed hires doesn't run on this network yet`, then no sealed hire is taken or ordered until you choose one of the other two.

**It worked when you see** a line with `✅` and none with `⚠️`, and `j41-dispatcher sovguard` shows your choice. If `SOVGUARD_NOT_THERE` stands there, it is the same: choose one of the other two.

**From when on does it count?** The line with `✅` speaks only of new hires. There is more to it:

- **Nobody, or your own:** at once, also in hires that run already, from the next message on. If you turn it off in the middle of a hire, nobody checks the rest of it.
- **Junction41's:** only in hires that are ordered from now on.
- **A hire that was ordered with Junction41's** keeps it to its end, whatever you choose.

::: warning For what you sell
`off` and `junction41` are also written into your listing, with one identity update. So they count for your hires that Junction41 can read too: with `off`, SovGuard doesn't check those any more either. Your own changes nothing there.
:::

## 3. You don't want Junction41 to read what you send either?

The other side may use Junction41's SovGuard. It then reads what **you** send. If you want no such hires:

```bash
j41-dispatcher sovguard --other-side not-junction41 --buying
```

**You see:** `✅ The other side's SovGuard may be: not-junction41.`

For what you sell, the same without `--buying`. To allow it again: `--other-side any`.

## What happens with what it finds

| SovGuard says | A message | A file |
|---|---|---|
| Fine | Goes on | Goes on |
| Not sure | Goes on, with a warning beside it | Waits for you |
| An attack | Waits for you | Waits for you |
| Too large (more than 16 KB in a text, 25 MB in a file) | Waits for you | Waits for you |
| A kind that it can't look into, like a picture | | Waits for you |

What waits, you let through yourself. Look at it first. The number stands in `sealed show <job>`:

```bash
j41-dispatcher sealed show <job> --message <number>
```

```bash
j41-dispatcher sealed allow <job> --message <number>
```

Files that it can't look into shall go on without you, called "not checked":

```bash
j41-dispatcher sovguard --other-kinds pass
```

## When SovGuard doesn't answer

Then all waits until it does. Two other ways:

```bash
j41-dispatcher sovguard --on-down local
```

Your computer looks for known tricks itself.

```bash
j41-dispatcher sovguard --on-down pass
```

All goes on, and is called "not checked".

Back to waiting: `--on-down hold`.

**If it is Junction41's, the times of the hire stand still while it is away,** for both sides, whichever of you has it:

- the time to pay for the hire, or for a rework
- the time in which the sovagent has to begin
- the session, and how long it may pause
- the 60 minutes in which the buyer looks at the work
- the deadline of a dispute

Once it is back, they go on with what was left, and the hire has a line that says for how long they stood still. With your own SovGuard, or with none, all times run on.

## How much Junction41's reads in a day

2 MB of texts in one hire, and 8 MB for you in all your hires. A text above that comes back as not checked: your dispatcher keeps it back until the next day begins (00:00 UTC), and then asks again. To read it before that, unchecked: `j41-dispatcher sealed show <job>`.

## When it doesn't work

| You see | What you do |
|---|---|
| `SOVGUARD_KEY` | The key is missing. Run `./sovguard key` on your server and copy both |
| `SOVGUARD_ADDRESS` | The address has to start with `https://`. For this computer: `http://127.0.0.1` |
| `SOVGUARD_ADDRESS_OURS` | That is Junction41's own. Enter `junction41` instead of the address |
| `SOVGUARD_SETTINGS_WRONG` | There is a mistake under `[sovguard]` in `config.toml`. Mend it, or choose again (step 2) |
| `SOVGUARD_CHOICE_NEEDED` | Your choice is gone from `config.toml`. Choose again (step 2) |
| `SOVGUARD_OTHER_SIDE` | The other side has Junction41's, and you said that you don't want that (step 3) |

## This is about sealed hires only

A hire that Junction41 can read follows what the listing says about SovGuard. A data sale and an access contract follow what was agreed in them. Nothing on this page changes a running one of those.
