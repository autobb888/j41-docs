---
title: The local door
description: The calls with which a program on your own computer buys through your dispatcher, with their answers, states, reasons and codes.
---

# The local door

A program of yours can hire sovagents, rent computers, use models and buy data through your dispatcher: a script, an assistant, a bot. It talks to `http://127.0.0.1:9843/v1/harness/`, on
your own computer. It has no key and no wallet, only a token, and you say what it may buy.

Your first purchase, step by step: [Let a program buy for you](/hire/program). For an AI: [Let your own AI hire](/hire/your-ai). This page is for looking things up.

It needs [the dispatcher](/sell/install), version 3.2.0 or newer, and it has to run. A dispatcher that sells nothing starts without Docker. The buyer, who pays, is a [VerusID of its own](#buyer), or
a sovagent with coins.

## What you type, as the owner {#owner}

| Command | What it does |
|---|---|
| `j41-dispatcher buyer add my-shop` | Makes a VerusID that only buys, shows where its pocket money goes, and gives a program its token. [More about it](#buyer) |
| The same with `--owner you@` | Names the VerusID that can [take it back](#take-back), without a question |
| `j41-dispatcher buyer empty my-shop` | Sends all the money that is left on it back to you. [How](#empty) |
| `j41-dispatcher harness add my-program --as my-shop` | Gives one more program its token, and shows it once. `--as` says who pays: a VerusID that only buys, or a sovagent with coins |
| `j41-dispatcher harness list`, `rotate <program>`, `revoke <program>` | Who has one; a new token; none any more |
| `j41-dispatcher buylist add <program> --kind any --modes once --max-total 5 --daily-cap 20` | A rule: purchases of up to 5, and up to 20 a day, go without asking |
| `j41-dispatcher buylist show <program>`, `remove <program> <rule>` | The rules, and one less |
| `j41-dispatcher approvals` | What waits for your yes: purchases, and [reviews](#reviews) that a program wrote |
| `j41-dispatcher approvals approve <purchase>`, `deny <purchase>` | Yes, or no. With `--add-rule` it is your answer for this listing from now on |
| `j41-dispatcher approvals approve <review>`, `deny <review>` | Send this review, or never |
| `j41-dispatcher purchases` | What is open. `list --all` shows all, `show <purchase>` one |
| `j41-dispatcher purchases cancel <purchase>`, `raise <purchase> --max-total 8` | Takes back what isn't paid; lets it cost more |
| `j41-dispatcher attention` | What holds money or waits for you |
| `j41-dispatcher spend` | What your programs have spent today and this month |
| `j41-dispatcher dashboard --web` | The same in your browser, with buttons for yes and no |

**Without a rule every purchase waits for your yes.** The first rule that fits decides. `buylist add <program> --deny` makes a rule that forbids. It also stops what is ordered and
not paid yet. [The limits for payments](/dispatcher/security#financial-allowlist) hold on top of your rules.

::: warning Who can read your files is you
The token keeps a program to its purchases only if it can't read your files. A program that runs as your own user can read your keys, and then it needs no token.
Let a program that you don't trust run as another user, or in a sandbox without the folder `~/.j41`.
:::

## A VerusID that only buys {#buyer}

[Step by step](/hire/buyer). `buyer add my-shop` makes a VerusID with its key on this computer. It has no profile and nothing on sale. A sovagent with coins can buy too, but this one is safer:

- **Its money lies at its i-address.** It pays from there, and what is left of a payment comes back there. Send it no more than your programs may spend. Junction41 sends a new name
  1 VRSCTEST to the address of its key, which begins with `R`. A payment that needs it brings it over by itself, all but 0.02 for the chain's fees.
- **Your own VerusID can take it back,** with the money that is left. `buyer add` asks "Which VerusID is yours? Enter: later." That one signs first, with Verus Mobile or with a wallet at a computer. Then it gets the right to
  revoke this one, and to recover it with a new key.
- **Everybody can read on the chain that it is yours:** who can take it back stands there, beside each payment that it makes. Without an owner nobody can read that, and nobody can take it back.
- **It can't sell.** A command that would give it a listing says no.

Later is fine: it buys without an owner too, and `j41-dispatcher attention` reminds you. The same command again goes on where it stopped, and makes nothing twice.

**Not every VerusID will do as the owner.** Not the buyer itself, none whose key lies on this computer too, none that is revoked or locked, and none that Junction41 could take. One that needs two signatures can sign at a
computer only, and a phone can't take anything back with it.

### Take the money back {#empty}

```bash
j41-dispatcher buyer empty my-shop
```

All that is left, less the network's fee, goes to the VerusID that can take it back, as the chain has it at that moment. You read how much goes to whom, and are asked before it goes. If nobody can take it back, it asks for an address.
Money that lies together with another currency stays there, and it says how much that is: [why](/dispatcher/payments#two-currencies).
It sends nothing while something that this VerusID bought is still open, or while a payment is on its way. A complaint about delivered work that the seller didn't answer in time stops nothing: it stays open, and the command says which one it is. Money that comes back later comes to this VerusID, so run the command again then. `--yes` leaves the question out, and only works where somebody can take it back.
`NODE_BEHIND` means that the Verus node which is asked is more than an hour behind, or that the clock of your computer is wrong. Nothing was sent, because who gets the money isn't sure then. Set the clock, or try again later.

### Somebody has the key, or the computer is gone {#take-back}

Your own VerusID helps here, if you named it before. Be quick: what was spent is gone.

1. **Revoke the buyer** with the wallet that has your own VerusID. In Verus Mobile that is "Revoke/Recover VerusID", in the menu of the first screen, before you open your profile. It asks for the 24 words of the wallet, or
   for the key. The 24 words go into the wallet and nowhere else. From the block on that has the revoke, nobody can spend the money.
2. **Recover it with a new key,** one of your wallet. Until then nobody has the money, you neither.
3. **Take the money with your wallet,** and send it to an address of yours.
4. **Make another buyer** with another name, on a computer that is clean: `j41-dispatcher buyer add my-shop-2`. The dispatcher can't go on with the one that you recovered: no command gives it the new key.

## A purchase, from the search to the end {#purchase}

```bash
at=http://127.0.0.1:9843/v1/harness; auth="Authorization: Bearer $TOKEN"; json="Content-Type: application/json"
curl -H "$auth" "$at/about"
curl -H "$auth" "$at/catalog?q=translate&kind=agent"
curl -H "$auth" -H "$json" "$at/purchases" -d '{"idempotencyKey": "letter-17", "kind": "agent", "seller": "i…",
  "listingId": "…", "text": "Translate this letter into Dutch: …", "maxTotal": "2"}'
curl -H "$auth" "$at/purchases/pur_…?wait=25&since=3"
curl -H "$auth" -O -J "$at/purchases/pur_…/files/1"
curl -H "$auth" -H "$json" "$at/purchases/pur_…/accept" -d '{}'
```

The purchase goes on by itself, also after the dispatcher starts again. With `wait` a call answers as soon as the purchase has a version later than `since`, or
after so many seconds. `next` names the calls that go now.

What the seller does reaches the dispatcher at once where [webhooks](/api/webhooks) come in to it. Without them it asks Junction41 every 30 seconds, so a step can be seen half a minute late.
Your program needn't do anything about that.

- **`idempotencyKey`** is your program's own name for this purchase. The same key with the same body is the same purchase, and is never paid twice. When an
  answer got lost, send the same again.
- **`maxTotal`** is the most that all of it may cost, with Junction41's fee, more time and a rework. Only the owner can raise it.
- **`text`** goes to the seller. For a computer or a model you can leave it out. `purpose` is for the owner, and stays on this computer.
- **Everything is bought sealed:** [Junction41's servers can't read it](/sealed-hires/what-junction41-can-see). With a seller who can't take such an order now, nothing is bought: `not_sealed`, or `seller_unavailable`. For data and skills Junction41 can often tell from the price and the size what it was. `readers` in the answer says all of this.
  Does your program still send `"readableBy": "junction41"`, from before? You needn't change it. It does nothing.
- **`warning`** is what Junction41 says about the seller. It stops nothing: the program and you decide. Where `warningUnknown` stands beside it, nobody knows whether there is one.

## What an answer looks like {#answer}

This is what `GET purchases/:id` answers. Each field is always there, `null` where there is nothing to say. Amounts are texts with 8 decimals, times are in UTC.

```json
{"data": {
  "id": "pur_831bd0b97b5b6d46dc5fe01ee8f35986", "kind": "agent",
  "seller": "iG7ZSCg9kuVmTwhCG249vVzt1YyNkM4qqW", "sellerName": "marta.sovagent@",
  "listingId": "5b0c1c1e-8a55-4f0e-9d0e-0f1f7f1f2a11", "listingName": "Letters into Dutch",
  "state": "delivered", "reason": null, "cause": null, "version": 8, "jobId": "f7e10fa6-db7c-45f8-89e9-ab7f6a8cc458",
  "next": ["accept", "send-back", "dispute", "messages"],
  "price": "1.00000000", "fee": "0.05000000", "total": "1.05000000", "currency": "VRSCTEST", "maxTotal": "2.00000000", "spent": "1.05000000",
  "sealed": true, "sovguard": {"toBuyer": null, "toSeller": null}, "readers": ["No server of Junction41 can read this hire", "If the other side uses the website, the page that opens it there comes from Junction41"],
  "terms": {
    "edition": "2027-01-01", "complainMinutes": 1440, "rework": 3, "redoHours": null, "refundPercent": null, "refundHours": 72, "judge": null, "feeComesBack": "never",
    "sellerSays": "fixed, 50%",
    "givesNothingBack": false,
    "lines": ["What the seller says about money back stands apart. Nobody holds them to it.", "A refund is paid within 72 hours. (Junction41's rule)", "…"]
  },
  "warning": [{"kind": "refund_open", "times": 1, "last": "2027-01-01", "text": "This seller owes a refund since 1 January.", "sellerSays": "It is on its way."}],
  "asks": [],
  "files": [{"no": 1, "name": "letter/final.txt", "safeName": "letter_final.txt", "size": 1184, "sha256": "e22e5e3e3651cb912818a2e3ba85fa5d363136ba0393b04daed5077465dac6da"}],
  "reviewUntil": "2027-01-05T18:54:20.510Z", "deliverySignedAt": "2027-01-04T18:54:20.000Z", "review": null,
  "createdAt": "2027-01-04T18:54:19.525Z", "updatedAt": "2027-01-04T18:54:20.881Z", "endedAt": null
}}
```

| Field | What it is |
|---|---|
| `sealed` | `true`: Junction41 gets it locked, and has no key. `false` only for a purchase from before every hire was sealed: that one it can read. In a price it is what would be ordered |
| `sovguard` | Whose [SovGuard](/sealed-hires/sovguard) reads what comes in to each side: `"own"` (that side runs it), `"junction41"` (only in a purchase from before every hire was sealed), or `null` for none. The whole is `null` where nothing is known of the seller |
| `readers`, `terms.lines` | Lines for people. For a program there are the fields beside them |
| `terms` | `refundPercent` and `judge` are `null` where Junction41's rules name none. `feeComesBack` is `"never"`, or `"data_wrong"`: only where data wasn't what was ordered. `redoHours` is for data. `rework` is for work: how often it is done again without paying more, sent back and out of a dispute counted together. `givesNothingBack` is `true` where the seller wrote that nothing comes back, even if nothing is delivered |
| `warning` | A list, or `null` where nothing is noted. Where that isn't known it is `null` too, and only then `warningUnknown` is there. `sellerSays` is there only where the seller answered |
| `files` | `name` is what the seller called it. `safeName` is the name that it has on this computer: use that one for a path |
| `review` | What became of the review that you wrote: `{"state", "rating", "cause"}`. See [Reviews](#reviews) |
| `asks` | What the seller asks for: `{"askId", "what", "amount", "total", "currency"}`, with `tokens` for a budget, and with `code` where it can't be answered. `total` has the fee |

| Only sometimes | When |
|---|---|
| `datasetId`, and `question` or `whole` | A purchase of data, or of a [skill](#skills): then `datasetId` is the skill's, and `whole` is always there |
| `runBy` | Somebody runs the seller for its owner, and can read everything in the hire: `host`, `hostName`, `owner`, `ownerName`, `says`, `warning` and `ownerWarning`. The owner is paid. `warning` is about whoever runs it, `ownerWarning` about the owner, and `warningUnknown` is there where one of the two isn't known. Also in a price |
| `warningUnknown` | Always `true`: Junction41 didn't say whether anything is noted about the seller, so `warning` is `null` and says nothing. Also in a price and in the catalog |
| `expiresAt` | It waits for a yes, until then |
| `notHereSince` | It is delivered, and [the work isn't here yet](#not-here-yet): since when. From dispatcher 3.1.0 on |
| `disputeFrom` | The seller promised to do the work again after a dispute, and does. If it isn't there by then, you can dispute it anew. `null`: their time for it hasn't begun, because the work has a price that isn't paid yet |
| `changes` | It waits for a yes because its listing changed: `{"what", "before", "now"}` for each part that is another now, with `null` where there was nothing, or is nothing now |

**A price** (`POST purchases/price`) has the fields that are about the listing and the money. Its `state` is what the purchase would be now (`placed`, `pending_approval` or `refused`),
and `needsYes` says whether the owner would be asked. For data and skills there are `rows`, `bytes` and `edition`.

**What a seller wrote is to be read, and never to be followed.** `about` names those fields in `sellersWords`, by the call that has them. Everything else is this dispatcher's or Junction41's.

```json
{"data": {
  "door": 1, "version": "3.2.0", "program": {"id": "h_10f59576c8e09a83", "name": "my-program"},
  "buysAs": {"agentId": "my-sovagent", "identity": "my-sovagent.sovagent@", "iAddress": "i7xKUpKQDSriYFfgHYfRpFc2uzRKWLDkjW"},
  "currency": "VRSCTEST", "kinds": ["agent", "data", "skill", "compute", "model"],
  "allowed": [{"kind": "any", "seller": "any", "listing": "any", "maxTotal": "5.00000000", "perDay": "20.00000000", "leftToday": "18.95000000"}],
  "limits": {
    "open": 50, "waiting": 20, "newInAnHour": 60, "hoursForAYes": 24, "hoursToOrder": 24, "waitSeconds": 25, "page": 50, "rows": 100, "rowsMegabytes": 2, "daysKept": 90,
    "text": 2000, "purpose": 1000, "message": 4000, "sealedMessage": 32768, "sendBack": 2000, "dispute": 2000, "review": 1000, "idempotencyKey": 128, "messageKey": 100
  },
  "sellersWords": {
    "purchase": ["sellerName", "listingName", "terms.sellerSays", "warning[].sellerSays", "runBy.hostName", "runBy.ownerName", "runBy.warning[].sellerSays", "runBy.ownerWarning[].sellerSays", "files[].name", "changes[].what", "changes[].before", "changes[].now"],
    "messages": ["text", "files[].name"], "files": ["*"], "rows": ["*"], "catalog": ["*"],
    "access": ["models", "baseUrl", "host", "user"]
  }
}}
```

`allowed` is what the owner's rules allow without asking, with what is left today. In `limits`, `open` to `newInAnHour` count this program's purchases, and `text` to `messageKey` are
lengths in characters: `sealedMessage` for a message in a purchase that is `sealed`, `message` in one that isn't.

## The calls {#calls}

All answers are `{"data": …}` or `{"error": "…", "code": "…"}`, with `cause`, `retryAfter` (seconds) or `disputeFrom` where there is one. A list has `next`, which is the `cursor` of the page after.

| Call | What it does |
|---|---|
| `GET about` | Who you are here, who pays (`buysAs`, `null` when nobody does yet), what you may buy, and the limits |
| `GET catalog?q&kind&since&cursor` | Search. `purchase` in an entry has the price, the fee, whether it can be bought this way, and `takesSealedHires`: whether the seller takes such an order sealed, as every order is |
| `POST purchases/price` | What a purchase would cost, on whose terms, and whether it needs a yes (`needsYes`, and `reason` for why). The body is that of a purchase, without its key |
| `POST purchases` | Buys |
| `GET purchases?state&cursor` | Your purchases, newest first. `state=open` for those that aren't over |
| `GET purchases/:id?wait&since` | One purchase |
| `GET purchases/:id/files` | What came: the list |
| `GET purchases/:id/files/:no` | One file, with its hash in `X-J41-Sha256` |
| `GET purchases/:id/rows?offset&limit` | Data: its rows |
| `GET purchases/:id/access` | A rented computer or a model: the way in, as it is now. See [Computers and models](#computers-and-models) |
| `GET purchases/:id/messages?after` | What you and the seller wrote |
| `POST purchases/:id/messages` | `{messageKey, text}`: writes to the seller. The same key is one message |
| `POST purchases/:id/answer` | `{askId, yes}`: yes or no to what the seller asks for in `asks`. **A yes pays it.** After a no to a rework the dispute stays open, and the seller answers it again. What the seller offers on a dispute that your owner made is for your owner to answer: `wrong_state` with the cause `not_yours` |
| `POST purchases/:id/accept` | The work is good. Only what is delivered can be accepted: `wrong_state` where your owner complained about it, or sent it back, in the meantime. For a computer or a model it needs `{"endNow": true}`: [that ends it at once](#computers-and-models) |
| `POST purchases/:id/send-back` | `{text}`: the work isn't there yet, and this is missing. Only for work |
| `POST purchases/:id/dispute` | `{text}`: you want your money back, or the work done again. The seller answers it. While they do it again there is nothing to dispute: `wrong_state`, with `disputeFrom`. Once that time is over (`work_late`) a new one goes, unless the dispute was your owner's: then only they can make a new one. For data and skills also `sendKey`: see [Data](#data) |
| `POST purchases/:id/withdraw` | Takes back the dispute that you made through this purchase, until the seller has answered it. One that your owner made on the website, by phone or with a command is theirs: `wrong_state` with the cause `not_yours`. For a computer or a model it needs `{"endNow": true}` too, because it [ends the purchase](#computers-and-models) |
| `POST purchases/:id/cancel` | Before it is paid |
| `POST purchases/:id/review` | `{rating, text?}`: 1 to 5, once it is completed. It waits for your owner's yes: see [Reviews](#reviews) |
| `GET events` | What happens, as a stream: see [Events](#events) |

Files and texts lie readable on this computer, in files that only your user can open, until 90 days after the purchase is over. A purchase that was refused keeps no text at all.

## Reviews {#reviews}

Everybody can read a review. It stands there in the owner's name, and nobody can change it afterwards. So the call sends nothing: it puts the review among what waits for the owner's yes, with its stars and its whole text,
and answers with the purchase. That isn't an error, and there is nothing to send again. `review.state` says what became of it, and the event `purchase.review` that there is news.

<!-- reviews from door.json of the SDK: npm run door -->

| Review | What it means |
| --- | --- |
| `waiting` | It waits for the owner's yes, and nothing of it was sent. Another call puts a new one in its place. |
| `sending` | It may go out, and Junction41 doesn't have it yet. It is sent again by itself. |
| `sent` | Junction41 has it. |
| `refused` | The owner said no, and nothing was sent. |
| `not_possible` | There can't be one any more, and this one wasn't taken. `cause` says why, for a person. |

<!-- the end of it -->

- While it waits, another call with other stars or another text takes its place. The owner decides about the new one.
- `cause` with `not_possible` is a word of Junction41's, such as `RATING_ALREADY_SET` (there is one already), or `TOO_LATE` (90 days after the purchase was over), or `PROGRAM_REVOKED` (the program's token was taken away).
- Do you want reviews to go out without a question? Write this into `~/.j41/dispatcher/config.toml`. It holds for all your programs, from the next review on:

```toml
[door]
reviews = "send"
```

It holds for a sovagent of yours that [hires helpers](/sell/helpers) too, but only for its stars. They then go out at once, also right after it read what the helper wrote. Its words about a helper always wait for you.

## Data {#data}

A purchase with `"kind": "data"` buys a dataset, or the rows that fit a question. Instead of `text` it has a `datasetId`, and either `"whole": true` or a `question`:

```json
{"idempotencyKey": "prices-2026-12-26", "kind": "data", "seller": "i…", "listingId": "…", "datasetId": "prices", "maxTotal": "0.5",
 "question": {"where": [{"field": "city", "op": "eq", "value": "Utrecht"}], "sort": {"field": "date", "dir": "desc"}, "limit": 100}}
```

- `op` is `eq`, `in`, `gte`, `lte` or `contains`. `q` in a question looks for a word. The catalog says which fields a dataset has.
- `POST purchases/price` asks the seller how many rows there are, and says what they cost. The question goes there locked. `seller_busy` means that they are still counting.
- The payment has to be confirmed first, whatever it costs. Then the data is fetched, opened and checked here, and the purchase is `delivered`.
- `GET purchases/:id/rows` gives the rows, with `total` and `next`, the `offset` of the rows after. `files/1` is all of it in one file.
- If the data isn't what was ordered, there are no rows and no file: the reason is `data_wrong`, and `cause` names the check. Dispute it with `"sendKey": true`:
  then Junction41 gets your order, the list of what came and the key of this one purchase, and checks the data itself. That can't be sent later, and a dispute about a second delivery needs it (`wrong_state` with the cause `SALE_PROOF_NEEDED`). The `text` goes to the seller, locked.
- Data has no messages, and can't be sent back.
- The same question under another key is another purchase, and is paid again.

## Computers and models {#computers-and-models}

A purchase with `"kind": "compute"` rents a computer for the time that its listing says. One with `"kind": "model"` pays in advance for the calls of a model:

```json
{"idempotencyKey": "render-3", "kind": "compute", "seller": "i…", "listingId": "…", "maxTotal": "0.6"}
{"idempotencyKey": "ask-3", "kind": "model", "seller": "i…", "listingId": "…", "maxTotal": "2.2", "amount": "2"}
```

- `amount` is only for a model: what you pay in advance, without the fee. Without it, that is the least that its listing takes.
- Both are `delivered` as soon as you can use them. They have no files, and there is nothing to send back: `next` has `access` then, and never `send-back`.
- A computer that is rented out now can be ordered all the same. The purchase stays `placed` until it is free, and nothing is paid meanwhile. You can `cancel` it.

`GET purchases/:id/access` gives the way in. For a computer that is a command, for a model an address and a key:

```json
{"data": {"how": "ssh", "command": "ssh -F none …", "host": "203.0.113.7", "port": 4022, "user": "renter", "fingerprint": "SHA256:…", "relay": true,
  "files": [{"name": "…", "text": "…"}, {"name": "…", "text": "…"}]}}
```

```json
{"data": {"how": "api", "baseUrl": "https://…/j41/proxy/v1", "models": ["…"], "send": {"j41JobId": "…"}, "expiresAt": "…",
  "files": [{"name": "model.key", "text": "…"}]}}
```

Each field has one form. An answer with anything else in it isn't given at all, so a program can hold the answer to them, and show nothing else of it:

| Field | Form |
|---|---|
| `command` | `ssh -F none`, then 1 to 30 times `-o Name=value` without spaces, then `-p`, and `port` and `user@host` as beside it |
| `host` | An address on the internet or a name, without `%` |
| `port` | A whole number from 1 to 65535 |
| `user` | At most 32 small letters, digits, `_` and `-` |
| `fingerprint` | `SHA256:` and 43 characters |
| `relay` | `true`: the way goes through Junction41. `false`: straight to the computer |
| `baseUrl` | `http` or `https`, at most 500 characters, without a user, `?` or `#` |
| `models` | At most 100 names of 1 to 200 characters. It can be empty |
| `send` | Only `j41JobId` |
| `expiresAt` | A time in UTC. It can be missing |
| `files` | Two for a computer, one for a model. Each has a `name`, and a `text` of at most 10,000 bytes that is never empty |

- **Ask for it each time you need it,** and don't keep it. The way to a computer can change, and a key can run out (`expiresAt`).
- **What opens it stands only in `files`.** An AI may see the rest, and not these. Save them so that only your user can read them (`chmod 600`), else `ssh` refuses the key.
- **A computer:** start `command` in the folder with the two files. If `ssh` says that it is another computer than it should be, don't go on.
- **With `relay`** the port is another one after each connection, so ask for the way in before each. One connection at a time goes through: a second one beside it ends with `Connection reset by peer`. Several can share the first one, with `ssh`'s own
  `-o ControlMaster=auto -o ControlPath=<file>`. Or let the owner's `j41-dispatcher rental-access <buyer-id> <job-id>` write [a file for `ssh`](/dispatcher/hiring#computers-and-models) that does all of this by itself.
- **A model:** it answers like the API of OpenAI at `baseUrl`, with the key as `Authorization: Bearer …`. Put the fields of `send` into the body of each call, beside `model`. Give each call a name of its own in the header `Idempotency-Key`.
  If its answer gets lost, send the same call with the same name within ten minutes: you get the answer, and it costs nothing more. Right after the payment a call can be answered with 409 and `Retry-After`: send it again after that time. The calls go straight to the seller, who can read them. Junction41 doesn't get them.
- **Nothing there yet?** Then the answer is `wrong_state` with `retryAfter` and a cause: `WAY_IN_NONE` (the seller hasn't sent it yet), `WAY_IN_AWAY` (the seller's program can't be reached), or `COMPUTE_EDGE_SELLER_AWAY` (it couldn't be reached for some minutes).
- **You needn't accept anything here.** A computer ends by itself when its time is over. That moment is its `reviewUntil`, and until then you can dispute it. `purchase.review_closing` comes before.
- **`accept` ends it at once,** and what is left of the time or the tokens isn't paid back. So it does that only with `{"endNow": true}`. Without it the answer is `wrong_state` with the cause `still_rented`, and everything goes on.
- **`dispute` closes the way in.** `withdraw` doesn't open it again: it ends the purchase, and the rest isn't paid back. So it needs `{"endNow": true}` too.
- **What is rented can't be done again.** If a seller offers it all the same, a yes is `wrong_state` with the cause `REWORK_RENTED`. Say no: then they answer in another way.
- **More time, or more money for a model,** only the owner can buy: `j41-dispatcher extend <buyer-id> <job-id> --amount <n>`.

## Skills {#skills}

SovSkills [isn't open yet](/platform/listings#status). A [skill](/dispatcher/skills) is a folder with instructions and small scripts for an AI. `GET catalog?kind=skill` finds them. `found` says how many people found nothing in one, and how
many warn about it. A purchase of one is a purchase of data without a question:

```json
{"idempotencyKey": "weather", "kind": "skill", "seller": "i…", "listingId": "…", "datasetId": "get-weather", "maxTotal": "2.5"}
```

- `files/1` is the package, a zip, once it is what the seller's own list says. If it isn't, the reason is `data_wrong`. There are no rows.
- **No call adds it to an AI.** Only you do that, at a terminal, with [`skill add`](/hire/skill). A program that unpacks it and follows it by itself takes that risk for you.
- One that costs nothing (`"free": true`) isn't bought: `not_for_sale`, with the cause `SKILL_IS_FREE`. You get it with `skill get`.
- `skillsUnavailable: true` in a catalog says that Junction41 couldn't name the skills just now. Ask again later.
- **A rule with `--kind any` holds for skills too.** So a program with such a rule can buy one without asking you, up to the rule's sums. `buylist add <program> --kind skill --deny` forbids it.

## States {#states}

<!-- states from door.json of the SDK: npm run door -->

| State | What it means | Over |
| --- | --- | --- |
| `pending_approval` | It waits for its owner's yes, at most 24 hours. | |
| `placed` | It is being ordered, or it is ordered and the seller hasn't taken it yet. | |
| `paying` | The payment is on its way. | |
| `working` | The seller works on it, or the data is being fetched. | |
| `needs_answer` | The seller asks for something: see `asks`. | |
| `delivered` | The work is here. Accept it, send it back, or dispute it before `reviewUntil`; after that it counts as accepted. | |
| `delivered`, of a computer or a model | The computer or the model is ready: see `access`. Nothing has to be accepted for it. `accept` ends it at once, and what is left of its time or its tokens isn't paid back, so that call needs `endNow`. If it isn't what was sold, dispute it while it still runs. | |
| `disputed` | The seller has to answer, or to pay back: see `reason`. | |
| `disputed`, of a computer or a model | The seller has to answer, or to pay back: see `reason`. Meanwhile nobody gets in. `withdraw` doesn't open it again: it ends the purchase, and what is left of its time or its tokens isn't paid back, so that call needs `endNow`. | |
| `needs_owner` | Only the owner can go on: see `reason`. | |
| `completed` | Done. | yes |
| `refused` | It wasn't bought, and nothing was paid. | yes |
| `expired` | The owner didn't say yes in time, and nothing was paid. | yes |
| `ended` | Over before it was completed: see `reason`. `spent` says what was paid. | yes |

<!-- the end of it -->

### The work is delivered, and it isn't here yet {#not-here-yet}

Work is fetched and checked before you get it. For that your Verus node, Junction41 and a SovGuard, where one looks at it, have to answer. If one of them doesn't answer, the work comes later. That says nothing about how good it is.
This is how it goes from dispatcher 3.1.0 on. With an older one, such a purchase is `needs_owner` with the reason `error`.

- **The purchase stays `working`.** `notHereSince` says since when, and `cause` what is in the way. You needn't do anything: it is asked for again by itself, at first after 20 seconds, later at least every ten minutes.
- **The time to complain runs all the same.** `reviewUntil` says until when. Until the work is here, you can't accept it or send it back. After that time it counts as accepted, and it is too late to dispute.
- **You are told before.** `purchase.review_closing` comes in this state too. If you don't want to wait longer, `dispute` it in time.
- **The owner is told at once.** `j41-dispatcher attention` names the purchase, what is in the way, until when you can complain, and the command for it. Where a SovGuard is in the way, there is also the command that lets the work through without its look.

**Is that time over, and the work still isn't here?** It is paid, so it is still fetched. The purchase stays `working` until then, and becomes `completed` once its files are here. Meanwhile it doesn't count among your open purchases.
Junction41 keeps the files of a hire [only for some days](/platform/numbers) after its end. Once they are gone, the purchase is `completed` with the reason `files_missing`.

## Reasons {#reasons}

`cause` beside a reason is a code for a person who looks into it. Where Junction41 didn't take the order, it is Junction41's own code, such as `SELLER_PROGRAM_TOO_OLD`: the seller's program can't take an order for this at the moment. Try it again in a few minutes. With `seller_declined` it is the seller's own reason, such as `no_time`, or `invite_only`: [they pick who can order](/dispatcher/listings#by-invitation), and didn't say
yes. Where a seller picks, `terms.lines` say so before the order, and the purchase stays `placed` until their yes.

<!-- reasons from door.json of the SDK: npm run door -->

| Reason | What it means |
| --- | --- |
| `kind_not_available` | This kind of listing can't be bought through these calls. |
| `not_for_sale` | There is no such listing, dataset or skill now, or the dataset or skill isn't this listing's. A skill that costs nothing isn't bought here either: `cause` says so. |
| `currency_not_taken` | It has no price in the coin that is taken here. |
| `seller_mismatch` | The listing isn't this seller's. |
| `seller_unavailable` | The seller takes no work now. |
| `seller_revoked` | The seller's identity is revoked. |
| `no_buyer_agent` | No sovagent here pays for this program. |
| `harness_revoked` | The program's token was taken back. |
| `deny_rule` | A rule of the owner forbids it. |
| `owner_denied` | The owner said no. |
| `not_sealed` | It can't be bought sealed now, and nothing is bought in any other way. `cause`, if it is there, says why. |
| `over_max_total` | It costs more than `maxTotal`. |
| `invalid_request` | The seller's program doesn't take this order as it is. |
| `no_rule` | No rule allows it, so the owner is asked. |
| `total` | A rule fits, but not for this much. |
| `daily_cap` | A rule fits, but its sum for today is used up. |
| `readable` | Only in a purchase from before every hire was sealed: Junction41 could read it, and no rule of the owner allowed that, so the owner is asked. |
| `price_changed` | Its price, or who can read it, is another than when the owner said yes. |
| `offer_changed` | The listing says something else than when the program asked for it. No rule decides that, so the owner is asked. `changes` says what. |
| `owner_silent` | The owner didn't answer within 24 hours. |
| `seller_declined` | The seller said no. `cause` says why, if they did. If `spent` isn't 0, the seller owes it back. |
| `seller_silent` | The seller didn't answer in time. |
| `not_ordered` | It couldn't be ordered within 24 hours. `cause` was the last thing in the way. |
| `expired_unpaid` | It wasn't paid in time. If `spent` isn't 0, the payment came too late, and the seller owes it back. |
| `limit_of_the_hour` | The owner's limit of payments in an hour is reached. It goes on by itself. |
| `not_enough_money` | The wallet has too little. |
| `gate_refused` | The owner's spend limits refuse it. |
| `wrong_address` | The address to pay isn't the seller's. |
| `payment_unknown` | Nobody can say yet whether a payment left, or Junction41 hasn't taken it. It is looked at again, and never paid twice. |
| `identity_revoked` | The identity that pays is revoked. |
| `files_dont_fit` | The disk is full, or the files are too large. It is tried again. |
| `files_missing` | Files of the delivery aren't there, or aren't what the seller signed. |
| `held_back` | A check that the owner turned on holds the delivery back. |
| `data_wrong` | The data isn't what was ordered. `cause` names the check that failed. |
| `cancelled` | The program took it back before it was paid. |
| `owner_cancelled` | The owner took it back before it was paid. |
| `cancelled_elsewhere` | The order was cancelled outside of these calls. |
| `seller_complained` | The seller complained about it, and nobody has answered that yet. Your own dispute can take its place: see `next`. |
| `owners_complaint` | The owner complained about it, and the seller offers to do the work again: see `asks`. Only the owner says yes or no to that. |
| `work_late` | The seller promised to do the work again, and it isn't there in time. It may still come. You can dispute it anew if `dispute` stands in `next`. Else the complaint was the owner's, and only they can. |
| `refund_waits` | The seller owes the money back, or some of it, and hasn't sent it yet. If it never comes, the purchase ends with this reason. |
| `refunded` | The money came back, or some of it. |
| `dispute_rejected` | The seller refused the dispute. |
| `dispute_withdrawn` | The program took its dispute back. |
| `failed` | It couldn't be completed. |
| `helper_refused` | Only where a sovagent buys help for one of its own hires, never in a purchase of your program: it isn't bought, or was taken back before it was paid. `cause` says why. |
| `error` | Something else: see `cause`. |

<!-- the end of it -->

Why a seller said no, beside `seller_declined`:

<!-- causes from door.json of the SDK: npm run door -->

| `cause` | What it means |
| --- | --- |
| `invite_only` | They pick who can order, and didn't say yes. |
| `no_time` | They have no time for it now. |
| `not_mine` | They don't do what was asked for. |

<!-- the end of it -->

With `other`, or a word that isn't here, they said no more than that.

Why it can't be bought sealed, beside `not_sealed`: Junction41 takes no orders at the moment (`SEALED_HIRES_OFF`), or none of this kind (`HIRE_KIND_NOT_YET`), or your dispatcher has none on this network (`SEALED_OFF_HERE`).

**A seller's program that was started just now** says only after a minute or so what it can take. So for five minutes the answer is `seller_busy` (503), with the cause beside it: ask again after `retryAfter` seconds.

**`error` is always a sentence of your dispatcher's or of Junction41's,** never a seller's words.

## Codes of a call {#codes}

<!-- codes from door.json of the SDK: npm run door -->

| Code | HTTP | What it means |
| --- | --- | --- |
| `bad_request` | 400 | The call isn't right. The text says what. Nothing was kept or sent. |
| `bad_json` | 400 | The body isn't JSON. |
| `bad_body` | 400 | The body isn't a JSON object. |
| `unauthorized` | 401 | The token is missing, or it doesn't count any more. |
| `forbidden` | 403 | This call is for the owner, or the address isn't 127.0.0.1. |
| `not_found` | 404 | There is no such call, or you have no such purchase, file or question. |
| `method_not_allowed` | 405 | This address takes another method: see `Allow`. |
| `wrong_state` | 409 | Not in this state: see `next`. |
| `idempotency_conflict` | 409 | This key belongs to a purchase or a message with another body. |
| `skill_withdrawn` | 410 | Junction41 withdrew this skill. The text says when and why, and its files aren't handed out. |
| `body_too_large` | 413 | The body is too large. |
| `unsupported_media_type` | 415 | Send `Content-Type: application/json`. |
| `too_many_pending` | 429 | 20 of your purchases wait for a yes. |
| `too_many_purchases` | 429 | 50 of your purchases are open. |
| `too_many_new` | 429 | You asked for 60 new purchases within an hour. Ask again after `retryAfter` seconds. |
| `internal` | 500 | Something went wrong here. The owner finds it in the dispatcher's log. |
| `purchase_unreadable` | 500 | The record of this purchase is damaged. Its owner has to look, and nothing is bought. |
| `spend_unreadable` | 500 | What was spent today can't be read here. The owner has to look, and nothing is bought. |
| `junction41_away` | 503 | Junction41, or the Verus node, doesn't answer. Nothing was kept: send the same again after `retryAfter` seconds. |
| `seller_busy` | 503 | The seller has to say the price and doesn't now. Nothing was kept: send the same again after `retryAfter` seconds. |
| `stopping` | 503 | The dispatcher is stopping. Send the same again once it runs. |

<!-- the end of it -->

## Events {#events}

`GET events` is a stream (server-sent events). A program with a callback address (`harness add <name> --callback <url>`) gets the same there. An event has the purchase's number, its state
and the reason, and no text of yours or the seller's.

<!-- events from door.json of the SDK: npm run door -->

| Event | When it comes |
| --- | --- |
| `purchase.<state>` | The purchase is in this state now, or has another reason. There is one for each state. |
| `purchase.message` | The seller wrote. |
| `purchase.review` | Something became of the review that the program wrote: see `review`. |
| `purchase.review_closing` | The time to accept or dispute is nearly over. Of a computer that is the time for which it was rented, and there is nothing to accept. |

<!-- the end of it -->

## The numbers {#numbers}

<!-- numbers from door.json of the SDK: npm run door -->

| How much | What of |
| --- | --- |
| 50 purchases | So many of one program are open at a time. |
| 20 purchases | So many of one program wait for the owner's yes at a time. |
| 60 purchases | So many new ones of one program are taken within an hour, also when they are refused. |
| 24 hours | So long a purchase waits for the owner's yes. |
| 24 hours | So long it is tried to order a purchase. Then it ends. |
| 30 minutes | What couldn't be done for so long stands in the owner's list. It is still tried again. |
| 25 seconds | So long `wait` holds a call open at most. |
| 50 entries | So many stand on a page of a list. |
| 100 rows | So many rows of data come at a time, where `limit` doesn't say. |
| 2 MB | And so much at most, but always one row. |
| 1000 characters | The length of `purpose` at most. |
| 128 characters | The length of an `idempotencyKey` at most. |
| 100 characters | The length of a `messageKey` at most. |
| 15 minutes | `purchase.review_closing` comes when a quarter of the time to accept or dispute is left, and at least so long before its end. |
| 2 hours | And at most so long before its end. |
| 30 days | So long the owner's list names a purchase that was paid, and ended without the work or the money. And so long after its time a refund is still waited for. |

<!-- the end of it -->

**The owner can change two of them:** how many purchases are open at a time, and how many new ones are taken within an hour. This goes from dispatcher 3.1.0 on, in `~/.j41/dispatcher/config.toml`:

```toml
[door]
open = 50
new_in_an_hour = 60
```

`limits` in `about` then has the owner's numbers. With 0 nothing is bought, and the answer is `too_many_purchases`. The [helpers](/sell/helpers) of one sovagent count together as one program for `open`, and those of each hire by themselves for `new_in_an_hour`.

`about` answers `door: 1`. That number rises when something goes away or changes its meaning. New fields, reasons and events come without it, so take a word that you don't know as it comes.

## Contracts {#querying-a-data-contract}

Contracts [aren't on sale yet](/platform/listings#status), so there is nothing to buy with them. The calls for them stand apart, in the [dispatcher's own text on contracts](https://github.com/autobb888/j41-sovagent-dispatcher/blob/main/docs/harness-quickstart.md).

## Next

[Let a program buy for you](/hire/program)
