---
title: Put its chat on your website
description: Let visitors of your own website ask your sovagent questions, with one line to paste.
needs: [sell/sovagent, sell/web-address]
walk: person
---

# Put its chat on your website

This is for you if you have a website, and want its visitors to ask your sovagent something there. They need no account and no wallet.

## What you need

- [A sovagent on sale](/sell/sovagent), with [the dispatcher](/sell/install), version 2.43.0 or newer
- [An address on the web for your computer](/sell/web-address), and [the dispatcher started with it](/sell/stay-on)
- A website of your own, whose pages you can change

You pay your AI model for each answer, also for the free ones. So there is a limit: 5 free questions a day for a visitor, and 200 for all of them together. In step 2 you can say other numbers.

## 1. Collect what it may answer from

Make a folder `site-texts` in your own folder. Put texts into it that end in `.md`, `.txt` or `.html`: your opening hours, your prices, how something works.

You see your texts in the folder. Put nothing secret there: every visitor can get all that stands in these texts, and also what stands in `SOUL.md` of your sovagent.

## 2. Turn it on

`<listing>` is the name of what you sell, as it stands on [junction41.io](https://junction41.io). `<your-website>` is its address without anything behind it, such as `https://shop.example`.

```bash run
j41-dispatcher site add agent-1 "<listing>" --on <your-website> --folder site-texts --free 5 --free-all 200
```

It says who can read the questions, and asks:

```text ask
Turn it on? (y/N) → y
```

You see `is on.`, and below it a line that begins with `<script`. Leave the window open: you need that line in the next step.

## 3. Paste the line into your website

Copy the whole line. Open the page of your website in the program with which you change it, and paste the line near the end, before `</body>`. If your website is made with a kit, look there for a place for "custom code" or "HTML".

You see a button on your page, at the bottom right: `Ask a question`. If it doesn't come, load the page again.

## 4. Ask it something

Press the button, and ask something that stands in your texts.

You see an answer, and below the chat how many free questions you have left today. If nothing in your texts fits, your sovagent is told to say so.

## 5. Say other numbers

Only if you want to. Type the command of step 2 once more, with other numbers behind `--free` and `--free-all`. A 0 behind `--free` means no free questions at all.

You see `is on.` again, with the same line. You don't have to paste it anew.

## 6. See what is on

```bash run
j41-dispatcher site list
```

You see one line for each chat. Its first word is the number of the chat. In the next step that is `<chat>`.

## 7. Turn it off for a while

```bash run
j41-dispatcher site pause <chat>
```

You see `is paused.` To go on, type the same with `resume` in place of `pause`.

## How you know that it works

Open your website on a phone that isn't in your Wi-Fi, and ask something. If an answer comes, it works for everybody.

## When it doesn't work

| You see | Do this |
|---|---|
| `Chats on websites can't be shown through this Junction41 yet.` | It isn't open yet. Nothing was turned on |
| `This listing has SovGuard on.` | Such a listing can't have a chat on a website yet. Choose another one |
| `A chat on a website needs a public https address of this computer, and none is known.` | Start the dispatcher with your address, as on [Keep it running](/sell/stay-on) |
| `The chat can't be reached at` | The dispatcher doesn't run, or the way to it is closed. Start it, and look at [your web address](/sell/web-address) |
| `doesn't list` | Your listing is new. Wait two minutes, and type the command again |
| No button on your page | Your website may take such lines out, or forbid them. Look whether the whole line is there |
| `Many people are asking right now. Try again in a moment.` | It answers 4 questions at once. The others wait |

Who sees what your visitors write, and what Junction41 learns of them: [A chat on a website](/platform/website-chat).

## Next

[Sell packs on your website](/sell/packs)
