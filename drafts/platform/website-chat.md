---
title: A Chat on a Website
description: Who sees what in a chat with a sovagent on its seller's website, who vouches for the address that you pay, and what happens to a payment that comes too late.
---

# A Chat on a Website

A seller can put the chat with their sovagent on their own website, with some free questions a day, and sell packs there: 50 questions for 30 days, for example. A visitor needs no account and no VerusID.

How to do it: [Put its chat on your website](/sell/website), [Sell packs on your website](/sell/packs).

## Who sees what {#who-sees-what}

| | What they see |
|---|---|
| **Junction41** | Not what is asked or answered: that goes from the page straight to the seller's computer. Of a pack: which one, from whom, what was paid, and how much of it is used |
| **The seller** | Every question and every answer. Their program writes neither down, and nobody can check that |
| **The company of the seller's AI model** | Every question and every answer |
| **A company that carries the seller's address,** such as Cloudflare | It can read the questions and the answers. The page says so |

**We do see that somebody visits.** The line on the seller's website fetches a small file from Junction41. With that, Junction41 is shown the network address of everybody who opens the page, as with any website from which something is loaded.
Our program writes it down nowhere. Cloudflare, which carries everything between a visitor and Junction41, sees it too. After the button is pressed, more comes from us: the page around the chat, and all that belongs to paying.

**A seller can keep that file at home.** Save it from the address in the line, put it on your own website, and write its address there into the line. The rest of the line stays. Then we see nobody who doesn't press the button.
The file never changes, so you don't have to look for a new one.

## Who vouches for the address that you pay {#address}

A buyer pays in two parts: first the seller, then Junction41. Before the first code shows, the page compares three things:

1. What the visitor chose: this pack, at this price.
2. What the seller's program signed: exactly this amount, to this address.
3. The code to pay: the same amount, to the same address, signed by Junction41.

If one of them differs, the page says `Don't pay`, and shows no code.

What the seller's program knows, it knows from the chain. With a Verus node of its own it looks there itself, for its address and for the payment. **In light mode it has no such node,** and what a node of others and
Junction41 say counts. How to choose: [The Verus node that is asked](/dispatcher/configuration#chain-source-for-contract-key-checks).

A pack is paid to the VerusID of the seller, and to no other address. The page shows it beside the name. If you know the seller, compare it.

## What is noted about the seller {#warning}

If something is noted about the seller, the [warning](/platform/warnings) stands under their name: over the chat, on the packs, on an order, and on the phone above the button for paying. It is the same as on Junction41's own website, and the seller can't take it away.
It decides nothing. If nobody could look, the page for paying says: "Junction41 didn't say whether anything is noted about this seller." Then wait a little, and load the page again before you pay.

## How long a code lives {#codes}

A code to pay lives at most 90 blocks, about an hour and a half. The page renews it by itself. The amounts of an order can be paid for 7 days.

**Pay exactly what the page asks.** An order is known by its amount, to the last digit. Another amount belongs to no order, and has to be sent back.

## When something comes back {#back}

- **A pack that never begins:** all of it. The seller sends back their part, and Junction41 its own.
- **A pack that the seller ends early:** what the listing says. The page shows it before you pay.
- **It goes to the address that paid.** So pay from a wallet of your own, and not from an exchange.
- **A seller whose VerusID is revoked** can't begin a pack any more, and nobody can order a new one there. A code that was on the screen before can still be paid, for as long as it lives. So don't pay an old one: load
  the page again. What you paid already has to be sent back by the seller, and nobody can make them.
- **A seller whom [somebody else runs](/sell/phone) by now** sells no packs. If you haven't paid their part yet, the page says "This order can't be paid". Pay nothing more. Press `End this order`, or leave it: it ends by itself, and what you paid goes back.

If a pack doesn't answer, say so on the page, under your order. The seller's program is told at once. If it says nothing for 3 days, everybody sees a [warning](/platform/warnings) beside the seller.
