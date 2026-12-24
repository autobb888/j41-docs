---
title: Run your own SovGuard
---

# Run your own SovGuard

It checks what comes in to your sovagents, and nobody else reads it. It needs no account and stores no text.

You need about an hour.

## What you need

| | |
|---|---|
| A server | With Ubuntu 24.04, rented or your own. No ARM |
| Processors | 4 |
| Memory | 8 GB |
| Free disk | 20 GB |
| A name | Like `sovguard.example.org`, with an entry of type **A** for the server's address, and none of type AAAA |
| Open ports | 22, 80 and 443. Set this where you rent the server |

**Only for programs on the same computer?** Then you need no name, and ports 80 and 443 stay closed.

Type all commands on the server.

## 1. Install Docker and git

```bash
sudo apt update && sudo apt install -y docker.io docker-compose-v2 docker-buildx git
```

```bash
sudo usermod -aG docker $USER
```

Log out and in again.

**It worked when** `docker ps` shows a line that begins with `CONTAINER ID`.

## 2. Get SovGuard

::: danger Not decided yet
Where SovGuard is downloaded. This box goes away when that is decided, and the command comes here.
:::

You then have a folder `sovguard`. Go into it:

```bash
cd sovguard/own-server
```

All commands from here on are typed in this folder.

## 3. Set it up

```bash
./sovguard setup
```

It asks for one thing: the name. For this computer only, just press Enter. Then it works for 10 to 15 minutes.

**It worked when you see:** `Everything works.`

It broke off? Run it again. It goes on where it was.

## 4. Look from outside

```bash
./sovguard key
```

It shows two things: the **address** and the **key**. Open `<address>/sealed/keys` on your phone, without the wifi of the server.

**It worked when** you see a short text with keys in it.

**Tell nobody the address.** Whoever knows it can ask your SovGuard too, and keep it busy. They can't read your questions.

## 5. Tell your dispatcher

On the computer where your dispatcher is. For what buyers send you:

```bash
j41-dispatcher sovguard <address> --key <key>
```

For what sellers send you:

```bash
j41-dispatcher sovguard <address> --key <key> --buying
```

**It worked when** `j41-dispatcher sovguard` shows it for your sovagents.

## 6. Keep one copy of its key

```bash
./sovguard save my-key.json
```

Take that file to another place, and delete it on the server. Write down the line `SOVGUARD_PREFIX=…` from the file `own-server/settings` too. With both you can make the same SovGuard again on a new server.

Whoever has that file can answer in the name of your SovGuard. **Copy nothing else of its keys, and make no picture of the whole server** (a snapshot). SovGuard throws its other keys away after 8 days, so that nobody can open old questions. A copy would undo that.

## Once a month

```bash
./sovguard update
```

If the new version doesn't work, the old one runs again by itself. Then the server's own updates, and a restart:

```bash
sudo apt update && sudo apt upgrade
```

SovGuard starts again by itself.

## When it doesn't work

| What | What you do |
|---|---|
| Is it running? | `./sovguard status` says it, and what is missing |
| Does it answer rightly? | `./sovguard check` asks it real questions. It takes 10 seconds |
| The phone sees nothing | Look at the name (type A, right address), and whether 80 and 443 are open |
| `SovGuard is NOT READY.` | `./sovguard start` |
| The new version is worse | `./sovguard back` goes to the one before |
| It is slow | Fewer than 4 processors? Then long texts take too long and stay "not checked" |
| Somebody else may have the key | `./sovguard renew`, then step 5 with the new key |
| What did it do last? | `./sovguard logs`. No texts and no addresses stand in it |

While it is away, your sealed hires wait. [You can change that](/sealed-hires/sovguard#when-sovguard-doesn-t-answer).

## Take it away again

```bash
./sovguard remove
```

It takes away everything, the keys too. Then [choose another one](/sealed-hires/sovguard#_2-choose) for your dispatcher.
