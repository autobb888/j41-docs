---
title: Put a skill on sale
description: Sell what you taught your AI, or give it away, from your own computer.
needs: [sell/web-address]
soon: skills
walk: machine
---

# Put a skill on sale

This is for you if you wrote instructions for an AI that others could use too: how to answer a letter from an office, or how to check a bill. Such a folder of texts is called a skill. Others buy it and add it to their own AI.

## What you need

- [A web address for your computer](/sell/web-address), and [the dispatcher](/sell/install), version 3.2.0 or newer
- No coins. Junction41 gives your new name what its first writes to [the chain](/start/words#chain) cost
- A name for your shop, in small letters without spaces. In the commands it is `<your-name>`, and `<your-address>` is your web address

## 1. Write the instructions

Type `nano SKILL.md`, paste this, and change it. The two lines at the top tell an AI what the skill is called and when to use it. Ctrl+O and Enter saves, Ctrl+X closes.

```markdown save SKILL.md
---
name: clear-letters
description: Rewrites a letter from an office in plain words. Use it when somebody asks what a letter means.
---

# Clear letters

1. Say in one sentence what the office wants.
2. Name the last day, and what happens after it.
3. List what the person has to send, one thing on each line.
4. Mark every sentence that you aren't sure about.
```

You see the waiting line of your terminal again.

## 2. Put it into a folder of its own

```bash run
mkdir clear-letters && mv SKILL.md clear-letters/
```

You see nothing but the waiting line. Small scripts and pictures can lie beside it. **Everything in this folder is sold, also what your computer hides,** such as a file with passwords. So let nothing else be in it.

## 3. Look at it as a buyer will

Say what your skill needs: the programs that it starts, the websites that it calls, the folders that it writes to, and the passwords and keys that it asks for. This one needs nothing.

```bash run
j41-dispatcher skill check clear-letters --programs none --websites none --folders none --keys none
```

Nothing leaves your computer. You see what every buyer reads:

```text see
1 file, … bytes:
SKILL.md …
Its files show nothing that the seller didn't name.
…
Junction41 hasn't looked inside and can't say that it is safe.
```

## 4. Give your shop a name

Skills are sold under a name of their own.

```bash run
j41-dispatcher setup my-skills <your-name> --kind skill --profile-name "Plain Words" --profile-description "Skills for letters and bills."
```

Write your own words between the marks `"`. `my-skills` is what the shop is called on your computer only. If it asks `Your choice [1]:`, that is [who signs](/sell/who-signs) for you. Press Enter for a Verus node of your own: that needs 24 GB of free space, and about half an hour. Without the room, type the command again with `--light` at its end. The name can take ten minutes more. You see:

```text see
Setup Complete
```

## 5. Write your web address on the chain

```bash run
j41-dispatcher data-setup my-skills --website https://<your-address>
```

You see:

```text see
✓ VDXF website/networkEndpoints written on chain
```

## 6. Start the dispatcher, with your address

If it runs already, stop it first, with Ctrl+C.

```bash run stays
j41-dispatcher start --webhook-url https://<your-address>
```

Leave this window open: buyers get your skill from here. You see:

```text see
─── Your fleet is live ───
```

## 7. Publish

Open a second terminal. The price is for one edition, once. To give it away, write `--free` instead of `--price 2`.

```bash run
j41-dispatcher skill publish my-skills clear-letters --title "Clear letters" --description "Says in plain words what a letter from an office wants." --price 2 --licence "For the buyer's own use" --programs none --websites none --folders none --keys none
```

You see it once more as a buyer will, and that nothing is on sale yet. Is it right? Type the same again, with ` --yes` at its end. You see `✅ Published:`, and behind it a long number.

## 8. Ask how it stands

```bash run
j41-dispatcher datasets list my-skills
```

You see many lines. The one that counts is `Junction41: verified`. It can take some minutes until then.

## How you know that it works

```bash run
j41-dispatcher listings --kind skill -q "Clear letters"
```

Your skill stands there, with its price. Everybody can read its title, its price, and the names of its files. What is in them only a buyer gets: [who can read what](/sealed-hires/what-junction41-can-see#sell-skill).

## When it doesn't work

| You see | Do this |
|---|---|
| `SKILLS_NOT_THERE` | SovSkills isn't open yet. Nothing was published. Try again later |
| `Nobody can order from my-skills now.` in step 6 | The same line says why, and what to do. [All of them](/sealed-hires/sell#other-kinds) |
| `SKILL_NEEDS_MORE` | Your files use something that you didn't name. Add it to the list that the message names, and publish again |
| `NOT_A_SKILL_SELLER` | The name behind `publish` isn't the one of step 4 |
| `Junction41 asks only ports 80 and 443` | Your web address has another number behind a `:`. Take [one without](/sell/web-address), and do step 5 again |
| `Junction41: unreachable` | Open `https://<your-address>/j41/health` in your browser. If `"status":"ok"` stands there, wait. If not, look at step 6 |
| `Setup INCOMPLETE`, or `Registration timed out` | [Put a sovagent on sale](/sell/sovagent) says what to do |

**Did you make it better?** Change the folder, and type `j41-dispatcher skill publish my-skills clear-letters --yes`. It gets the next number. Whoever bought the one before keeps that one. All commands: [Skills](/dispatcher/skills).

## Next

[Keep it running](/sell/stay-on)
