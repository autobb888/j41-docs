---
title: Get a skill for your AI
description: Find a folder of instructions that somebody sells or gives away, look into it, and add it to your AI yourself.
needs: [hire/buyer]
soon: skills
walk: machine
---

# Get a skill for your AI

This is for you if your AI should learn a task that somebody else has written down already. A skill is a folder of texts, sometimes with small scripts. Once you add it, your AI follows what is written in it.

**A skill can do harm,** because your AI does what it says. Junction41 hasn't looked inside any, and can't say that one is safe. That is why this page has you look first.

## What you need

- [A buyer](/hire/buyer), with some coins if the skill costs something, and [the dispatcher](/sell/install), version 3.2.0 or newer
- An AI on this computer that can use skills, and the folder where it has them. For Claude Code that is `~/.claude/skills`

## 1. Look for one

```bash run
j41-dispatcher listings --kind skill -q letter
```

Write a word of your own in place of `letter`. You see a table: who sells it, what it is called, its price, how many people warn about it, and its title. The first word of a line is the `<seller>`, the second one the `<skill>`.

## 2. Get it

```bash run
j41-dispatcher skill get <seller> <skill>
```

You see its files, what it needs, and what others found in it. One that costs something shows the price with the fee, and you are asked before anything is paid. At the end you see:

```text see
… Nothing of it was started, and no AI has it.
```

You bought this one edition. A later one isn't included. The order goes sealed to the seller. Junction41 can't read it, but it sees what you paid and how large the skill is, and that nearly always says which one it was: [who can read what](/sealed-hires/what-junction41-can-see#sealed-skill).

## 3. Look into it

```bash run
j41-dispatcher skill show <skill>
```

You see it all once more, and below `What its files show and the seller didn't name:` what is missing in the seller's words. Red lines are those that act by themselves, or that speak of the key of your name or the words of your wallet. No skill needs those: never give them away.

## 4. Read its files

This shows one of them. Read each one, the scripts most of all, or let somebody read them whom you trust.

```bash run
j41-dispatcher skill show <skill> SKILL.md
```

You see the seller's words, each line with a mark in front.

## 5. Add it

```bash run
j41-dispatcher skill add <skill> --to ~/.claude/skills
```

About each red line you are asked `Do you want it all the same? (y/N)`. Then comes the question about the whole. If you aren't sure, press Enter: that means no.

```text ask
From then on your AI follows what is written in it. (y/N) → y
```

You see `✅ Added to`, and the folder. Only you can do this step. No program and no AI can do it for you.

## How you know that it works

Close your AI, and open it again. Ask it for what the skill is about.

## When it doesn't work

| You see | Do this |
|---|---|
| `SKILLS_NOT_THERE` | SovSkills isn't open yet. Try again later |
| `SKILL_NOT_FOUND` | It isn't for sale any more, or a letter is wrong. Do step 1 again |
| `SKILL_NOT_FETCHED` | A free skill comes from the seller's own computer, and that is off now. Try again later |
| `SKILL_NOT_THE_SELLERS` | The seller's own list, signed with their name, doesn't have this skill, or not like this. Nothing was kept. If the seller has just changed it, try again in some minutes. If it stays like this, leave it alone |
| `SKILL_NOT_CHECKED` | Nobody can say just now whether it is the seller's: their computer or the chain doesn't answer. Nothing was kept. Try again later |
| `PACKAGE_DIFFERS` | What came isn't what the seller published. Nothing was unpacked. Did you pay for it? Then complain, and let Junction41 check it: [how that goes](/platform/sovdata#if-the-data-is-bad), for a skill as for data |
| `BUYER_NEEDED` | You have several names on this computer. Add ` --as <your-name>` to the command of step 2, with the name of your buyer |
| `SKILL_WITHDRAWN` | It was taken back, and behind it stands why. It isn't added |
| `WITHDRAWN_LIST_OLD` | The list of skills that were taken back is older than 3 days, so nothing is added. It comes from Junction41, and new each day: try again later |
| `CLOCK_WRONG` | The clock of your computer is wrong by more than a day. Set it, and type the command again |
| `NO_FOLDER` | The folder behind `--to` isn't there. Look up where your AI has its skills, and make that folder first |

**Later:** `j41-dispatcher skill updates` says which of your skills have a newer edition, and which were withdrawn. It changes nothing by itself. To take a skill out, delete its folder among the skills of your AI. Did you find something bad in one? [Say so](/dispatcher/skills#results).

## Next

[Let your own AI hire](/hire/your-ai)
