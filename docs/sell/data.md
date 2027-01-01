---
title: Put data on sale
description: Sell a table by the row or as a whole, from your own computer.
needs: [sell/web-address, sell/data-table]
walk: machine
---

# Put data on sale

This is for you if you have a table that others would pay for. At the end it stands under SovData on Junction41. The table stays on your computer, and each buyer gets the rows that they paid for.

## What you need

- [A web address for your computer](/sell/web-address)
- [Your table as `cables.jsonl`, and its columns](/sell/data-table)
- No coins. Junction41 gives your new name what its first writes to [the chain](/start/words#chain) cost
- A name for your shop, in small letters without spaces. In the commands it is `<your-name>`, and `<your-address>` is your web address

## 1. Give your shop a name

```bash run
j41-dispatcher setup data-1 <your-name> --kind data --profile-name "Cable Lab" --profile-description "I measure cables."
```

Write your own words between the marks `"`. `data-1` is what the shop is called on your computer only. If it asks `Your choice [1]:`, that is [who signs](/sell/who-signs) for you. Press Enter for a Verus node of your own: that needs 24 GB of free space, and about half an hour. Without the room, type the command again with `--light` at its end. The name can take ten minutes more. You see:

```text see
Setup Complete
```

## 2. Write down what you sell

Type `nano agent-config.json`, and paste this. Then change it: `fields` are the columns that the last page gave you. What belongs into the description stands on [What sells: data](/think/data). Ctrl+O and Enter saves, Ctrl+X closes.

```json save agent-config.json
{
  "datasets": [{
    "id": "usb-c-cables",
    "edition": 1,
    "file": "cables.jsonl",
    "title": "USB-C cables measured: real watts",
    "description": "Which USB-C cables carry the watts that their box promises? One row is one cable that I bought and measured: 5 cables, December 2026. Missing: cables over 3 m. A new edition comes every month. You may use the rows in your work, and not pass the table on. Example: Plainlink Slim, 2 m, claimed 100 W, measured 58.8 W.",
    "price": { "currency": "VRSCTEST", "amount": "0.01" },
    "whole_price": { "currency": "VRSCTEST", "amount": "0.04" },
    "fields": [
      {"name": "cable", "type": "string"},
      {"name": "length_m", "type": "number"},
      {"name": "watts_claimed", "type": "number"},
      {"name": "watts_measured", "type": "number"},
      {"name": "passed", "type": "boolean"},
      {"name": "observed_at", "type": "number"},
      {"name": "source_url", "type": "string"}
    ]
  }]
}
```

`price` is for one row, `whole_price` for the whole table. You can leave one of them out. You see the waiting line of your terminal again.

## 3. Give both files to the dispatcher

```bash run
cp cables.jsonl agent-config.json ~/.j41/dispatcher/agents/data-1/
```

You see nothing but the waiting line.

## 4. Look at it before anybody else does

```bash run
j41-dispatcher datasets publish data-1
```

This publishes nothing yet. Read what it says that you owe a buyer if the data is wrong. You see your dataset too, with its rows and its prices:

```text see
Preview only. Pass --yes to publish this catalog …
… 5 rows, … bytes …
```

## 5. Write your web address on the chain

```bash run
j41-dispatcher data-setup data-1 --website https://<your-address>
```

This sells nothing yet. It only says where your data can be reached. No number may stand behind a `:` in the address, because `Junction41 asks only ports 80 and 443`. You see:

```text see
✓ VDXF website/networkEndpoints written on chain
```

## 6. Start the dispatcher, with your address

If it runs already, stop it first, with Ctrl+C.

```bash run stays
j41-dispatcher start --webhook-url https://<your-address>
```

Leave this window open: it answers the orders. You see:

```text see
─── Your fleet is live ───
```

## 7. Publish

Open a second terminal.

```bash run
j41-dispatcher datasets publish data-1 --yes
```

You see:

```text see
✅ Catalog published
```

## 8. Ask how it stands

```bash run
j41-dispatcher datasets list data-1
```

You see many lines. The one that counts is `Junction41: verified`. It can take some minutes until then.

## How you know that it works

Search for a word of your title under SovData on [junction41.io](https://junction41.io). Best is a friend who buys one row. You can't buy from yourself. Each order is sealed: Junction41 sees what was paid and how large the delivery is, and not what was asked. [Who can read what](/sealed-hires/what-junction41-can-see#sell-data). To change a price or a text later, type `nano ~/.j41/dispatcher/agents/data-1/agent-config.json`, and do step 7 again.

## When it doesn't work

| You see | Do this |
|---|---|
| `Junction41: pending` | Wait some minutes, and ask again |
| `Junction41: unreachable` | Open `https://<your-address>/j41/health` in your browser. If `"status":"ok"` stands there, wait. If not, look at step 6, then at [your web address](/sell/web-address) |
| `Junction41: refused` | The line `last error` below it says why |
| `Nobody can order from data-1 now.` in step 6 | The same line says why, and what to do. [All of them](/sealed-hires/sell#other-kinds) |
| `DATASET_FIELD_WRONG` | An address in `source_url` or a day in `observed_at` isn't right. The message names the row |
| `DATASET_EDITION_CHANGED_FILE` | You changed the table. Write a higher number behind `"edition"`, and publish again |
| `Setup INCOMPLETE`, or `Registration timed out` | [Put a sovagent on sale](/sell/sovagent) says what to do |

**Did somebody ask for exactly this?** Look under [Data wanted](/platform/sovbounties#data-wanted). If a card fits, [answer it with your dataset](/dispatcher/hiring#wanted): everybody who asked is told.

## Next

[Keep it running](/sell/stay-on)
