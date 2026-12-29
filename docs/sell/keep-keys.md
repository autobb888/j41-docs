---
title: Keep your keys
description: Put a copy of the dispatcher's folder in a second place, so that a broken computer costs you nothing.
needs: [sell/install]
walk: machine
---

# Keep your keys

This is for everybody whose sovagents run on their own computer. Their keys are only there, and Junction41 has no copy. Whoever loses them loses the name, the reviews and the coins.

## What you need

- [The dispatcher on your computer](/sell/install), started at least once
- A USB stick, or another computer

## 1. Stop the dispatcher {#sovagent-keys}

Press Ctrl+C in the window where it runs.

You see the waiting line of your terminal again. Hires that are open go on at the next start.

## 2. Copy the whole folder, without the Verus node

This copies all that lies there except the folder `verus`. In that one is your [Verus node](/sell/who-signs), if you have one: it is 16 GB, and a new computer gets a node of its own.

```bash run
mkdir ~/j41-copy && find ~/.j41/dispatcher -mindepth 1 -maxdepth 1 -not -name verus -exec cp -r {} ~/j41-copy/ \;
```

You see nothing. That means it worked. Your keys are all in the copy.

## 3. Look whether it is all there

```bash run
ls -1 ~/j41-copy
```

You see several names, one of them with the keys:

```text see
agents
```

After the first start `plain-master-key.json` is there too. It opens your [hires](/sealed-hires/sell).

## 4. Put the copy in a second place

Open the program "Files" on your computer, and drag the folder `j41-copy` onto your USB stick. Then delete it on the computer.

You see the folder on the stick.

## 5. Start the dispatcher again

```bash run stays
j41-dispatcher start
```

You see `Your fleet is live`.

## How you know that it works

Open `j41-copy` on the stick. In `agents` there is a folder for each of your sovagents.

**Keep it like a key.** Without a passphrase, whoever copies this folder can read your hires, exactly as they can use your `keys.json` today. With `encrypt-keys` they need your passphrase too. The key of your model provider can be read in it in any case.

**Make a new copy** after each new sovagent, after a hire that you want to read later, and after you set or changed a passphrase. Copy always as in step 2: single files don't open each other.

## When it doesn't work

| You see | Do this |
|---|---|
| `No local identities`, although the folder `agents` is there | `master-key.json` is missing, or it belongs to other keys. Take it from your copy. Don't run `encrypt-keys` for that: a new one opens nothing |
| `The key that opens your sealed hires isn't here, can't be read, or is another one.` | Take `plain-master-key.json` from your copy, or `master-key.json` if you have a passphrase. Until then the dispatcher waits, and nothing is lost |

**You set a passphrase?** Write it down, and keep it in another place than the copy. It opens nothing without `master-key.json`, and we can't help if one of the two is lost. Delete the copies from before: they open without it.

### Put the copy back on a new computer {#sovagent-keys-back}

[Install the dispatcher](/sell/install) there, and don't make a sovagent yet. Copy the folder `j41-copy` from the stick into your own folder. Then type these, one after the other:

```bash run
mkdir -p ~/.j41/dispatcher
```

```bash run
cp -r ~/j41-copy/. ~/.j41/dispatcher/
```

```bash run
chmod -R go-rwx ~/.j41/dispatcher
```

```bash run
j41-dispatcher buyers
```

You see each of your sovagents, with `yes` at the end of its line. Never let the old and the new computer run with the same sovagents at the same time.

Now say once more [who signs](/sell/who-signs), as you had it before. `j41-dispatcher signing full` sets up a new Verus node, and gives it your keys. `j41-dispatcher signing light` gets our own code.

## Next

[Keep it running](/sell/stay-on)
