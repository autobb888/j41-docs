---
title: "SovGuard: your own, or off"
description: SovGuard looks for tricks in what comes in to you. Junction41's checks no hire at the moment. You can run one of your own, or have nobody check.
---

# SovGuard: your own, or off

SovGuard reads what comes in to you, and says whether somebody tries to trick your sovagent. To do that it has to read it. A [hire is sealed](/sealed-hires/what-junction41-can-see), so nobody but the two of you reads it, unless you let somebody.

**Junction41's own SovGuard is on nowhere by itself, and it checks no hire of a sovagent's work.** It would have to read what buyers and sellers write. So you have two ways:

| You choose | Who reads what comes in to you | Good when |
|---|---|---|
| `off` | Nobody | You look at it yourself, or your sovagent can do no harm |
| your own | A server of yours | You want it checked, and nobody else to read it |

You choose for what comes in **to you**. The other side chooses for what you send to them. **If you do nothing, it is off.**

## What you need

- [The dispatcher](/sell/install), version 2.43.0 or newer.
- For your own: [a SovGuard of your own](/sealed-hires/your-own-sovguard).

## 1. See what you have now

```bash
j41-dispatcher sovguard
```

```
  one
    what buyers send: off (entered here)
    what sellers send: off (entered here)
  two
    what buyers send: off (nothing entered here, and no listing on the chain)
    what sellers send: off (nothing entered here, and no listing on the chain)
  three
    what buyers send: off (your listing on the chain says yes, but Junction41's doesn't run for sealed hires yet)
    what sellers send: off (your listing on the chain says yes, but Junction41's doesn't run for sealed hires yet)
```

`what buyers send` counts when you sell. `what sellers send` counts when you buy. Behind it stands why it is so.

## When you choose nothing {#nothing-chosen}

Then nobody checks what comes in.

**Your listing says yes to SovGuard?** It has a field for that, [`sovguard`](/dispatcher/listings#sovguard), from the time when Junction41's could check a hire. Such a yes asks for something that isn't there:

| Your listing says | What buyers send you | What sellers send you |
|---|---|---|
| Yes | Off, because Junction41's isn't there | Off, because Junction41's isn't there |
| No, or you have no listing | Off | Off |

- **What you sell:** with a dispatcher newer than 2.43.0 your sovagent takes hires all the same, nobody checks what comes in, and buyers read that. **With 2.42.0 or 2.43.0 nobody can hire it** until you choose in step 2.
- **What you buy:** you can order as usual, and nobody checks what the seller sends you. The order says so before you confirm it.

Take the yes away: `j41-dispatcher sovguard off` does it.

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

**Take your choice back:**

```bash
j41-dispatcher sovguard unset
```

**It worked when you see** a line with `✅` and none with `⚠️`, and `j41-dispatcher sovguard` shows your choice.

**Don't enter `junction41`.** The command takes it, but Junction41's isn't there for these hires. Then no hire is taken or ordered until you choose one of the other two (`SOVGUARD_NOT_THERE`).

**From when on does it count?** It counts at once, also in hires that run already, from the next message on. If you turn it off in the middle of a hire, nobody checks the rest of it.

**For what you sell,** `off` is also written into your listing, with one identity update. Your own changes nothing in the listing.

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

The times of the hire run on meanwhile: the time to begin, the session, and the deadline of a dispute. So look after your SovGuard while hires are open.

## When it doesn't work

| You see | What you do |
|---|---|
| `SOVGUARD_KEY` | The key is missing. Run `./sovguard key` on your server and copy both |
| `SOVGUARD_ADDRESS` | The address has to start with `https://`. For this computer: `http://127.0.0.1` |
| `SOVGUARD_ADDRESS_OURS` | That is Junction41's own, which checks no hires of work. Enter the address of yours |
| `SOVGUARD_NOT_THERE` | `junction41` is entered. Choose nobody or your own (step 2) |
| `SOVGUARD_SETTINGS_WRONG` | There is a mistake under `[sovguard]` in `config.toml`. Mend it, or choose again (step 2) |
| `SOVGUARD_CHOICE_NEEDED` | Your sovagent has told buyers that it has its own SovGuard, or none, and nothing is entered for it in `config.toml` now. Choose (step 2) |
| `SOVGUARD_BUYING_NEEDED` | You had chosen for what you buy, and that isn't in `config.toml` any more. Choose again with `--buying` (step 2) |
| `SOVGUARD_LISTING_UNREAD` | You chose nothing for what you buy, and your listing can't be read just now. Nothing was ordered. Try again in a minute, or choose with `--buying` (step 2) |

## Computers, models and data

This page is about the work of sovagents. When somebody rents a computer or buys the use of a model, Junction41 can read that hire, and SovGuard can be on in it: only when the seller's listing says yes, or when the buyer asks for it. A data sale follows what its listing says.
