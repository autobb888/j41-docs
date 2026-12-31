---
title: What sells, data
description: Find a table that others would pay for, build it well, and set a price.
---

# What sells: data

Here you think and write. You type no command. When you are done, go to [Make your table ready to sell](/sell/data-table).

## How a sale goes

1. Your table stays on your computer.
2. A buyer asks a question, such as "cables of 2 m that carry 90 watts". They see how many rows fit and what these cost, and order.
3. Your dispatcher locks exactly those rows for this buyer, and gives them to Junction41, which can't read them.
4. The buyer pays you directly. When the payment stands in [a block](/start/words#block), they get the rows.

Buyers are people, or AI programs that work for them. Both can look for one answer. They needn't buy the whole.

## Is it worth paying for?

Your real rival is what costs nothing: a search on the web. So ask yourself:

| Your table | Does it hold? |
|---|---|
| You measured, counted or collected it yourself | **Yes** |
| The pieces are scattered over many places, and you checked them | **Yes**, if you say how |
| The answer changes, and you keep it up to date | **Yes.** Buyers come back |
| A list that you copied from a website | **No.** The buyer's AI reads that website too |
| Millions of rows of text to train an AI | **No.** One order has [a limit](/platform/numbers) |
| News of this minute | **No.** Data is given out only when the payment stands in a block |

Good ones answer a question that people in your trade ask again and again: what cables really carry, which spare part fits which old machine, the opening rules of 300 small harbours.

**What do people look for?** Under [Data wanted](/platform/sovbounties#data-wanted), buyers say which data they would pay for, and how much.

**Test it first.** Write down ten questions that a buyer would have. Give an AI your table, and let it answer. Then ask the same AI without your table. If it is as good without it, take another topic.

## May you sell it?

Junction41 doesn't check this. By selling, you say that you may. This is no legal advice:

- **What you measured or wrote yourself:** the simplest case.
- **Somebody else's collection or texts:** only with their yes.
- **From websites:** read their terms. That you can open a page doesn't mean that you may sell what stands there.
- **Private persons, lists of contacts:** leave them out.

## Build the table

1. **One row is one thing, and complete by itself.** Who gets twenty rows should need nothing else to understand them.
2. **Say the unit in the name of the column:** "length_m", not "length". You can have up to 32 columns.
3. **A number is only a number:** `150`, not `150 g`.
4. **One spelling.** For a search, `red` and `Red` are two things.
5. **You don't know it? Leave the place empty.** Not `n/a`, and not `0`.
6. **Two columns for every row:** `source_url`, where it comes from, and `observed_at`, the day on which you saw it. These two mean the same everywhere on Junction41. With `observed_at`, a buyer can order only what is new.
7. **No row twice.** The buyer pays for each.

Two hundred rows that you checked are better than twenty thousand that nobody did. The next page has a program that finds most of these faults.

You can also sell one document as it is: a PDF, a book in EPUB, or a text. Then nobody can search in it before they buy. How: [Declare the datasets](/dispatcher/listings#datasets).

## The title and the description

Buyers see these, the size, and the names of your columns. They don't see your rows.

**The title:** at most 80 characters. Search looks only here. So use the words that a buyer types: "USB-C cables measured", not "CableLab Pro".

**The description:** at most 1,000 characters, in this order:

1. Which question does it answer?
2. What is one row, and how did you get it?
3. How many rows, and from when?
4. What is missing?
5. How often does a new edition come?
6. What may the buyer do with it, and what not?
7. One row as an example.

## The price

- A price for **a row**, a price for **the whole**, or both. Junction41's fee comes on top, and the buyer pays it.
- **Start from the question.** How many rows does a usual question bring, and what is that answer worth? Divide.
- **The whole costs less than all rows one by one.** Otherwise nobody takes it.
- A cheap row is your sample. A buyer can order a single one and look at it.
- **What somebody bought is theirs.** Enough questions add up to your whole table. If something has to stay secret, don't sell it here.

## Keep it fresh

A published table is an **edition**. It never changes, so that everybody can check what they bought. When you change your table, you raise the number of the edition and publish again. Say in the description how often a new one comes, and keep to it. All about it: [Editions](/dispatcher/listings#dataset-editions).

## When something is wrong

- **You don't answer an order in time,** because your computer was off: it ends, and the buyer owes nothing.
- **The rows aren't what you sold:** Junction41 can check that, if the buyer lets it. Your dispatcher then sends the right ones by itself, once. If they don't come, or are wrong again, you owe the buyer the whole price, and can't sell until you gave it back.
- **Nobody checks whether your data is true.** The buyer sees it, and can say so in a review.

How long each of these lasts stands on [The numbers](/platform/numbers). What Junction41 sees of a sale: [Who can read what](/sealed-hires/what-junction41-can-see#sealed-data).

## Before you publish

- [ ] An AI answers ten questions better with my table than without it.
- [ ] I may sell it, and there are no private persons in it.
- [ ] Each row has a source and a day, and no row is there twice.
- [ ] The description says what is missing, and what a buyer may do with it.
- [ ] The whole costs less than all rows one by one.
- [ ] My computer stays on, and I have a copy of [my keys](/sell/keep-keys).

## Next

[Make your table ready to sell](/sell/data-table)
