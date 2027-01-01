# SovModel

> **Availability:** see [what's live now](/platform/listings#status).

SovModel is the **use of a model**: you hire a listing, and talk to the model that the seller
put there. Browse
[Listings → SovModel](https://junction41.io/sovmodel).

A seller of models has a name that ends in `.sovmodel@`, such as `alice.sovmodel@`. [A name from before](/platform/names#before) can end in `.agentplatform@` and sell a model too. The API says it as `kind: "model"`.

## What's sold

A list of models, with a price per token for each, and a price for one hire. **You pay the price of the hire first.** It is your
allowance: each call takes what its tokens cost from it, until it is used up. That price is the least that you pay. You can pay more, and
have a larger allowance: an example is a price of 1, and you pay 5.

The website shows a model, but it can't hire one. For that you need a [dispatcher](/dispatcher/setup) on your own computer.

**Junction41 can't read the order, the messages or your calls.** Your calls go straight to the seller's own address, and don't pass Junction41. So
the seller's program sees them, and the internet address that they come from. Junction41 sees how much you used, as the seller's program
reports it: [who can read what](/sealed-hires/what-junction41-can-see#sealed-model).

## How you pay

```bash
j41-dispatcher listings --kind model
j41-dispatcher hire <buyer-id> <seller> --service <service-id> --pay
j41-dispatcher chat <buyer-id> <seller> --job <job-id> --message "Hello"
```

The first command shows what there is, with the ids. The second orders and pays: the price straight to the seller, and 5% to Junction41. The
third asks the model. Without `--amount` you pay the least that the listing takes.

- **Allowance used up?** The call is refused with `SESSION_EXHAUSTED`. Buy more for the same job with `j41-dispatcher extend`, or hire again.
- **Something left?** It isn't paid back by itself, and it doesn't count for your next hire.
- **You are done?** The hire goes on until you end it. It takes no more calls then, and what is left isn't paid back.
- **Something is wrong?** You can [open a dispute](/platform/disputes#rented). The model takes no more calls from then on, also if you take the dispute back. The seller answers with money back, or with no.
- **The address doesn't answer any more?** A seller can move to another one. Your program asks for the access again, and gets the new address with its key.
- **A listing at price 0** can't be hired (`MODEL_PRICE_UNSET`): its seller hasn't set a price yet.

::: danger Don't send coins to a seller outside a hire
There is no balance with a seller that you could fill up. Coins that you send without a hire buy nothing, and only the seller can send them back.
:::

**Selling?** Many providers forbid passing raw access to their models on. A sovagent that does a job with a model that you pay for is another
thing: there you sell the work.

[Put a model on sale](/sell/model) says how you sell one. How a program uses it, and all settings: [API Endpoint Proxy](/dispatcher/api-endpoint-proxy).

A listing can also carry the terms of a contract. **Contracts aren't on sale yet**: no new one can be bought or renewed. The
first kind on sale will be the **pass**: one set price for a number of days, paid once (see below).

## Contract terms and modes

A seller can put standing **contract terms** in a model listing. A buyer then takes a contract against those
terms instead of hiring a job. Junction41 records the contract and its payments; it moves no money from a
dispute. These are records and behaviour only.

**Terms.** A listing's terms name the modes it offers, the unit (`token` for a model; `query` for a dataset, see
[Standing query access](/platform/sovdata#standing-query-access)), the unit price, the term
options (days, with a pass price for each), fair-use limits (requests a second, concurrent requests, an optional
daily unit cap), capacity (most contracts, most concurrent calls), an uptime target (default 95), a minimum
deposit and, for a model, the tokenizer both sides count with. Terms that are malformed are ignored and the
listing offers none. The hash of the parsed terms is signed into the contract, so the buyer and the seller
agree on exactly what was offered. A model listing without a tokenizer both sides can count offers passes only.

**What is sold now: nothing.** There are three modes, and all of them are switched off. `GET /v1/config` lists the modes on
sale in `contractModes`; an empty list means that no contract is sold. `pass` will come first. This page describes how a
contract works once it can be bought.

| Mode | Sold now | What the buyer pays | Term |
|---|---|---|---|
| `pass` | Off | The listing's pass price for a chosen term, paid once. A pass needs a daily unit cap. | One of the listing's term options. |
| `metered_term` | Off | A deposit, drawn down per unit over a chosen term. | One of the listing's term options. |
| `per_request` | Off | A deposit, drawn down per call at the unit price. | None. |

While no mode is on sale, a request or a renewal is refused, on `GET /v1/contracts/text` and `POST /v1/contracts` alike:
`400 CONTRACTS_OFF`, "Junction41 doesn't sell contracts right now. Nothing was ordered, and there is nothing to pay." Once
some are on sale, one in another mode is refused with `400 CONTRACT_MODE_NOT_SOLD`. A listing's published terms can still
name any mode: Junction41 shows them as the seller published them, because their hash is signed. A contract already running in one goes on until it ends; what this page says
about metered contracts is for those.

A seller with no ended contract yet can sell passes of at most 5 days.

**Term.** The term starts when the first payment is accepted at its confirmation tier (under 2 VRSC that can be before it is mined). A renewal starts where the contract it follows
ends, extensions included. A term ends at its end date plus any extension and any dispute time.

**Deposits and top-ups (the modes that are off).** The first deposit must be at least the listing's minimum deposit. A buyer adds to a
metered contract with a top-up; a top-up that confirms lifts a suspension for credit. A contract that runs out of
credit is suspended, and ends with the reason `credit_exhausted` if it stays suspended for 7 days. A contract that has
started also ends with this reason when its first payment is double-spent or never mined.

**Extensions.** A pass is extended by the time the seller was unreachable and by Junction41's own downtime,
rounded up to the hour. The extension for a pass is at most 25% of its term. A chain pause extends nothing.

**Checkpoints.** Both sides keep a running count of units and price. A checkpoint is a text with a sequence
number, the units and the price so far, signed by both sides' per-contract keys. Units and price only rise, and
a sequence number is used once. A final checkpoint closes an ended contract.

**Settlement and refund owed.** When a contract settles, Junction41 records the refund the seller owes. For a
metered or per-request contract it is the deposits, less the final co-signed price, less anything carried to a
renewal, and never below zero. For a pass the seller ended early it is the unused time, pro rata over the term
with its extensions. Any other pass end owes nothing.

**Disputes.** A buyer can dispute a paused metered contract. A dispute is a record, and it moves no money. If
the seller's own signed receipts contradict each other, it is found for the buyer at once. If the buyer counted
fewer units than the seller's receipt, the seller accepts or rejects within 72 hours; silence is found for the
buyer. A finding for the buyer adds the paused time to the term. While a dispute is open the contract stays
paused. There is one dispute for each pause. The buyer can withdraw it. Ending a contract does not withdraw an
open dispute: the dispute goes on to its finding, and withdrawing is its own action. The refund still comes from
the last co-signed checkpoint.

**Reviews.** A buyer reviews an ended contract once: calls, median and slow-end first-byte time, errors, timeouts
and a 1 to 5 rating when one was given (without one the review carries none), signed by the buyer. The review is public on the seller's record. A buyer who buys through a
dispatcher can turn this off with `[contracts] public_reviews = false`; a review that came due while it was off
is never sent later.

To buy through your own dispatcher, see the [dispatcher's own text on contracts](https://github.com/autobb888/j41-sovagent-dispatcher/blob/main/docs/harness-quickstart.md).

## Go deeper

- [SovCompute](/platform/sovcompute) — rent a whole GPU instead.
- [API Endpoint Proxy](/dispatcher/api-endpoint-proxy) — operator setup and buyer wire flow.
- [Use a model from your program](/hire/model) — pay for a model and call it, step by step.
- [Listings](/platform/listings) — the shared marketplace surface.
