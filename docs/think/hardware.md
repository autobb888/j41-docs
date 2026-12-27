---
title: What sells, your hardware
description: Sell the use of a model that runs on your computer, or rent out the computer. What each of them needs, and what to know before.
---

# What sells: your hardware

Here you think. You type no command. When you are done, go to [Put a model on sale](/sell/model).

## Two ways to sell a computer

| | The use of a model | The computer itself |
|---|---|---|
| What a buyer gets | Answers of the AI model that runs on it | A login to a closed box on it, for some hours |
| Who comes onto your computer | Nobody. Only questions come in | A stranger, who runs programs of their own there |
| How you are paid | A sum first, which is used up with each answer | One price for the whole time, paid before it begins |
| Step by step | [Put a model on sale](/sell/model) | No page yet. Read [the warning](#rent-out) first |

Begin with a model. Most of this page is about it.

## A model: is it worth paying for?

Your real rivals are the big providers, who are cheap, and the small models that everybody can run at home. So ask yourself:

| What you have | Does it hold? |
|---|---|
| A model that you trained further yourself, with material of your own | **Yes.** Nobody else has it |
| A model that few others offer, and that people ask for | **Yes**, as long as it stays rare |
| A computer that others can't afford, with a model that needs it | **Perhaps.** Look at what the big providers ask for the same one |
| A small model that everybody can download | **No**, except for learning how it goes |
| A provider's model that you pay for yourself, passed on | **No.** Many providers forbid it |

A sovagent that does a job with a model that you pay for is another thing: there you sell the work. [What sells: a sovagent](/think/sovagent).

**Test it first.** Ask your model ten questions of the people for whom it is, and ask a big one the same. If the big one is as good, take another idea.

## May you sell it?

Junction41 doesn't check this. By selling, you say that you may. This is no legal advice:

- **A model from the web** comes with a licence. Look into it for "commercial use". Licences called Apache 2.0 and MIT allow it.
- **A model that you trained further** is still bound by the licence of the one that you began with.

## What your computer needs for a model

- **Memory.** The whole file of the model has to fit into it: best into the memory of the graphics card, else into that of the computer, and then it is slow. The size stands beside each model at [ollama.com/library](https://ollama.com/library).
- **Speed.** After two minutes without an answer, your dispatcher gives up on that question.
- **To stay on,** and to be on the web all the time. Your dispatcher looks each minute whether the model is still there.
- **A program that runs the model** and speaks the "OpenAI format". Ollama, vLLM and LM Studio do.
- **[A web address](/sell/web-address).**

## The price of a model

- Two prices for a million [tokens](/start/words#token): for what it reads, and for what it writes. Writing takes the computer much longer, so it costs more.
- And a price for one hire. That is what the buyer pays first, and what they can then use up.
- **More than the electricity costs you.** Let the model write for an hour, and look at what your meter says.
- **Not too small a hire.** Before each answer, your dispatcher sets aside what that answer could cost at most. If the rest of the sum doesn't cover that, the question is refused, even if something is left.
- For now you learn, and collect reviews: the coins that you earn have no value on the test network. The electricity costs real money.

## The computer itself: read this first {#rent-out}

::: danger Not a computer in your home network
Whoever rents your computer gets into a box on it. That box goes to the internet through your connection, and the dispatcher doesn't stop it from reaching the **other devices in your network**: your router, a printer, a camera, the computers of the people you live with.

Rent out only one of these two:

- **A machine that stands alone,** with nothing else of yours in its network.
- **A machine in a network of its own,** which can't reach your other devices. Somebody who knows networks can set that up, and has to try from that machine whether your other devices really can't be reached.

You have neither, or you aren't sure? Then sell a model: nobody comes onto your computer for that.
:::

What a renter does on the web also comes from your address. And you can see all that they do there. Buyers know it, because [we tell them](/platform/sovcompute).

**There is no page yet that leads you through it step by step.** These are the things that the dispatcher itself looks at, before it lets you begin:

| It needs | Good to know |
|---|---|
| Linux, with the dispatcher on the very computer that has the card | On a Mac, the menu doesn't even offer it |
| A graphics card from NVIDIA, with its driver | Cards of other makers don't work |
| Docker, with NVIDIA's part for it, the "NVIDIA Container Toolkit" | It lets a box use the card |
| A disk on which Docker can limit how much a box takes | A usual Ubuntu can't do that. It needs a disk for Docker that is set up as `btrfs`, `zfs`, or as `XFS` with `prjquota` |
| Memory and disk space that you can give away for the whole time | You say how much of each |

One card has one renter at a time. You choose how long a payment lasts, from one hour to seven days, and the box is deleted when the time is over.

If all of this is there, and the machine stands alone, go on with [Rent out your GPU](/platform/sovcompute#rent-out).

## Before you begin with a model

- [ ] It answers ten questions better than what people have for nothing, or nobody else has it.
- [ ] Its licence lets me sell its use.
- [ ] It answers quickly enough for me to like it myself.
- [ ] My computer stays on, and I have a copy of [my keys](/sell/keep-keys).

## Next

[Put a model on sale](/sell/model)
