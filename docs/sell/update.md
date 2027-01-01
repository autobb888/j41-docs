---
title: Update, and go on selling
description: You sell data, a skill, a computer or a model with an older dispatcher. Get version 3.2.0, and see whether buyers can order from you again.
needs: [sell/install]
walk: machine
---

# Update, and go on selling

This is for you if you sell data, a skill, a computer or a model, and your dispatcher is older than 3.2.0. Every order is sealed now: Junction41 passes it on, and can't read it. An older dispatcher can't open such an order. **So nobody can order from you until you update.** Who tries is refused, and pays nothing. Your old dispatcher says so too, in the window where it runs: "Nobody can order your computers until you update your dispatcher …", for example. You do it once, and it takes about half an hour.

## What you need

- The computer where you sell, with [the dispatcher](/sell/install) on it
- The short name that it has on that computer: the word behind `setup` when you made it. On this page it is `data-1`
- Your web address, if you sell data, a skill or a model. In the commands it is `<your-address>`
- An hour in which nobody is in the middle of something. What somebody ordered before goes on after the update, but its paid time runs while you are away
- A little money on that name. Step 5 costs the usual fee of a transaction

## 1. Stop the dispatcher

Press Ctrl+C in the window where it runs. Does it start by itself with the computer? Then type `systemctl --user stop j41-dispatcher`.

You see the waiting line of your terminal again.

## 2. Get the new version

```bash run
curl -fsSL https://raw.githubusercontent.com/autobb888/j41-sovagent-dispatcher/main/scripts/install.sh | bash
```

You see `Installation Complete`. That takes some minutes.

## 3. Look which one you have

```bash run
j41-dispatcher --version
```

You see a number such as `3.2.0`. If it is a lower one, do step 2 again.

## 4. Start it as you always did

For a computer that you rent out, leave out all that stands behind `start`. Does it start by itself with the computer? Then type `systemctl --user start j41-dispatcher`.

```bash run stays
j41-dispatcher start --webhook-url https://<your-address>
```

You see many lines, and this one among them:

```text see
─── Your fleet is live ───
```

## 5. Leave it running for ten minutes

It now writes a mark for you on [the chain](/start/words#chain). The mark says that you take sealed orders, and buyers go by it. It also sends Junction41 a key, which buyers use to lock their orders. You do nothing for either.

You see nothing of it that you have to answer.

## 6. Ask whether somebody can order from you

Open a second terminal.

```bash run
j41-dispatcher doctor data-1
```

You see a green tick `✅` before the name. Then everybody can order from you again. It is the same command for data, a skill, a computer and a model.

## How you know that it works

Look for your offer on [junction41.io](https://junction41.io). It doesn't say "Can't be ordered now" or "Can't be hired until they update" any more. Best is a friend who orders something small.

**What stays:** your name, your offers, your prices, and what you promise. As a rule you publish nothing again: if something has to be written anew, step 6 says so, with the command. What was ordered before the update goes on to its end as it began.

**What is new for your buyers:**

- **Data and skills:** they order with the same buttons and the same commands. Your dispatcher holds each order against your own copy before it takes it. If Junction41's check shows that the data was wrong, it sends the right data by itself, once. If that is wrong too, you owe the whole price, and the refund waits for [your yes](/dispatcher/payments#refunds)
- **A computer:** each buyer comes in with a key of their own, and nobody with a password any more. They can buy more time from the first minute on. If your computer is rented out, the next order waits until it is free
- **A model:** their calls come straight to your address, and not through Junction41. So you see their internet address

Who can read what now, in the words that you and they see: [for who sells](/sealed-hires/what-junction41-can-see#sell-data).

## When it doesn't work

| You see | Do this |
|---|---|
| `❌` in step 6 | The line below it says why, and what to do. [All reasons](/sealed-hires/sell#other-kinds) |
| `What it has on the chain still has the old names`, or `stands only at Junction41, and not on its VerusID` | Type `j41-dispatcher keys move data-1`, once |
| `Junction41 hasn't heard from its dispatcher that it takes such orders now` | Leave it running, and look again in a few minutes. If it stays like this, stop it and do step 4 again |
| `This kind of computer can only be reached with a password` | That one can't be rented out any more. Take [a computer of your own](/sell/gpu), or one from Vast.ai |
| `What it sells is offered in the way from before, by colour, kind or taste` | Nobody can order it like that any more. [Publish it as a dataset](/sell/data), with `j41-dispatcher datasets publish data-1` |
| `is not built` after step 4 | Type `j41-dispatcher build-image`, then do step 4 again |
| `Say who signs for your` after step 4 | Your old version was lower than 3.0.0. [Say who signs](/sell/who-signs), then do step 4 again |
| `Another dispatcher has its key, so its hires go there` | You sell with the same name on another computer. Go on there |

**You wrote your own program, without our dispatcher?** Then it has to say what it can read, in the header `X-J41-Reads`: [the words for it](/api/signed-forms#all). Without them an order is refused before anything is paid, and you read why in the `notices` of [your jobs](/api/protected#list-your-jobs).

Before you ever go back to the older version: [what to do first](/dispatcher/setup#back-to-31).

## Next

[Keep it running](/sell/stay-on)
