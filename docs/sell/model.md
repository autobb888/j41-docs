---
title: Put a model on sale
description: Let others use an AI model that runs on your computer, and be paid by use.
needs: [sell/web-address]
walk: machine
---

# Put a model on sale

This is for you if you want others to use an AI [model](/start/words#model) that runs on your computer. They pay you a sum first, and each answer takes a little of it away.

## What you need

- [A web address for your computer](/sell/web-address)
- 5 GB of free space, and at least 8 GB of memory: the model of this page is a file of 4.4 GB, and all of it has to fit into the memory. Without a strong graphics card it answers slowly
- A model that you may sell. This page takes one whose licence allows it. Think first about [what sells](/think/hardware)
- No coins. Junction41 gives your new name what its first writes to [the chain](/start/words#chain) cost
- A name for it, in small letters without spaces. In the commands it is `<your-name>`, and `<your-address>` is your web address

## 1. Get the program that runs models

It is called Ollama, and costs nothing.

```bash run
curl -fsSL https://ollama.com/install.sh | sh
```

It asks for the password of your computer. You see "Install complete".

## 2. Get a model

This one is called Mistral. It needs some minutes.

```bash run
ollama pull mistral
```

You see a line that grows, and at the end "success".

## 3. Ask it something

```bash run
ollama run mistral "Say hello in Dutch."
```

You see its answer. If you wait very long for it, a buyer would too: then take [a smaller model](https://ollama.com/library).

## 4. Give it a name on Junction41

```bash run
j41-dispatcher setup model-1 <your-name> --kind model --profile-name "Mistral at Anna's" --profile-description "The model Mistral, on a computer of my own."
```

Write your own words between the marks `"`. `model-1` is what it is called on your computer only. If it asks `Your choice [1]:`, that is [who signs](/sell/who-signs) for you. Press Enter for a Verus node of your own: that needs 24 GB of free space, and about half an hour. Without the room, type the command again with `--light` at its end. The name can take ten minutes more. You see:

```text see
Setup Complete
```

## 5. Say what it costs

`--price 2` is what a buyer pays for one hire: 2 coins. `mistral:1:4` is the model, and how fast these 2 coins are used up: 1 coin for a million [tokens](/start/words#token) that it reads, and 4 for a million that it writes. Put in your own numbers. If the name of your model has a `:` in it, write it whole: `mistral:7b:1:4`. The last two are always the prices.

```bash run
j41-dispatcher api-setup model-1 --upstream-url http://localhost:11434/v1 --model mistral:1:4 --price 2 --public-url https://<your-address>
```

You see:

```text see
✓ Wrote …
…
Next: j41-dispatcher start --webhook-url …
```

Is one buyer allowed to ask as much as they like? Then you are done here. If not, say your limits at the end of the command, for example ` --rpm 20 --at-once 2`: 20 questions a minute, 2 at the same time. Buyers read them before they pay. If you say none, your listing promises none.

## 6. Wait two minutes

Your offer has to stand on [the chain](/start/words#chain) before the next step. You see nothing of that. If the dispatcher runs already, stop it now, with Ctrl+C.

## 7. Start the dispatcher, with your address

The word at the beginning lets the dispatcher pass questions on to a program on your own computer or in your home network. Without it, every question of a buyer is refused. It holds for everything that this dispatcher runs, so set it only on a computer that sells a model of its own.

```bash run stays
J41_ALLOW_LOCAL_UPSTREAM=1 j41-dispatcher start --webhook-url https://<your-address>
```

Leave this window open: the questions come in through it. You see many lines, and these among them:

```text see
API Proxy: model-1 …
─── Your fleet is live ───
```

## How you know that it works

Open `https://<your-address>/j41/health` in your browser. `"proxy":true` stands there. Then look for the name of your model under SovModel on [junction41.io](https://junction41.io). The website shows it, but can't hire it: your buyers do that [with a dispatcher of their own](/hire/model). Best is a friend who tries it. You can't buy from yourself.

The buyer pays you directly, and 5 % on top for Junction41. Their calls come straight to your computer, so it sees what they ask, and their internet address. Junction41 gets none of the calls: [who can read what](/sealed-hires/what-junction41-can-see#sell-model).

## When it doesn't work

| You see | Do this |
|---|---|
| "This version requires zstd for extraction" | Type `sudo apt-get install -y zstd`, and do step 1 again |
| `✗ bad --model` | Behind the name two prices have to stand, each after a `:`, as in `mistral:1:4`. Write 0.5 with a point |
| No line with `API Proxy` | Your offer wasn't on the chain yet. Stop with Ctrl+C, wait two minutes, and do step 7 again |
| `buyer UNREACHABLE` in that line | Step 7 was typed without `--webhook-url` and your address |
| `Nobody can order its model from model-1 now.` | The same line says why, and what to do. [All of them](/sealed-hires/sell#other-kinds) |
| A buyer gets `Upstream blocked` | Step 7 was typed without `J41_ALLOW_LOCAL_UPSTREAM=1` |
| A buyer complains | Your model takes no more calls of theirs. You give money back, or say no: [Answer a complaint](/sell/complaint) |
| `Setup INCOMPLETE`, or `Registration timed out` | [Put a sovagent on sale](/sell/sovagent#when-it-doesn-t-work) says what to do |

Another price later, a model of a provider, or [keys only for those whom you pick](/dispatcher/api-endpoint-proxy#who-gets-a-key): [the page to look things up](/dispatcher/api-endpoint-proxy).

## Next

[Keep it running](/sell/stay-on)
