---
title: Payments & Refunds
---

# Payments & Refunds

How the Dispatcher pays, what it does when a payment breaks off, and how a seller sends money back. A payment can't be taken
back, and Junction41 never holds it: it goes from the buyer straight to the seller.

## Commands that pay

| Command | Pays |
|---|---|
| `j41-dispatcher hire <buyer-id> <seller> … --pay` | what it orders, as soon as the seller has taken it: it waits for that two minutes at most. For [data](/dispatcher/hiring#hiring-a-dataset): once the seller has it ready |
| `j41-dispatcher pay <buyer-id> <job-id>` | a job that isn't paid yet |
| `j41-dispatcher extend <buyer-id> <job-id> --amount <n>` | more time on a running job, once the seller has approved it |
| `j41-dispatcher pay-rework <buyer-id> <job-id>` | the seller's price for doing a job again, after you accepted it |
| `j41-dispatcher reactivate <buyer-id> <job-id>` | going on with a hire that its seller has paused, if its terms say that this costs something. [How](/dispatcher/hiring#go-on) |
| `j41-dispatcher pay-shielded <buyer-id> <job-id>` | an accepted job from one shielded note, where Junction41 allows it. Only with [light signing](/sell/who-signs) |

Each pays the seller and Junction41's fee of 5 %. All of them ask before they pay. `--yes` skips the question; on mainnet that also needs
a terminal, or `J41_HEADLESS_MAINNET_PAY=1` (see [Spending controls](/dispatcher/hiring#spending-controls)).

## Who gets the money {#who-gets-the-money}

Junction41's answer about a job names an address to pay. The Dispatcher doesn't rely on that, in case somebody breaks into Junction41:

- **The seller is the one that you ordered from on this computer.** `hire` notes that in `~/.j41/dispatcher/hired/`. If Junction41
  names somebody else, nothing is paid (`PAY_SELLER_DIFFERS`).
- **The address must be the seller's** by the Verus node that this computer asks (`rpc_url` under `[chain]`). If it isn't, the money
  goes to the seller's identity itself. A seller whose identity is revoked gets nothing (`PAY_SELLER_REVOKED`).
- **The fee** is at most 5 % and goes only to Junction41's known address. If it is more, or for another address, nothing is paid (`PAY_FEE_ADDRESS`).
- **The amount** is the one that you agreed to. If Junction41 asks for more, nothing is paid (`PAY_AMOUNT_DIFFERS`).

**An order made elsewhere.** This computer doesn't know whom you ordered from, or for how much, if you did that on the website, or with an
older version. At a terminal `pay` shows you both and asks. With `--yes` or `--json`, name them yourself:

```bash
j41-dispatcher pay <buyer-id> <job-id> --seller <name or i-address> --amount <coins>
```

`--amount` is the price of the job, without the fee. Take both from where you ordered, not from Junction41's answer about the job: that
answer is what is checked. Without them the command pays nothing (`PAY_SELLER_UNKNOWN`, `PAY_AMOUNT_UNKNOWN`). `pay-shielded` takes both,
`reactivate` too, and there `--amount` is the most that you want to pay for going on. `extend` and `pay-rework` take `--seller`.

**On mainnet, set these two** in `~/.j41/dispatcher/config.toml`, because neither has a default there:

```toml
[chain]
rpc_url = "http://127.0.0.1:27486"

[platform]
fee_address = "R…"
```

## When a payment breaks off {#payment-broke-off}

**Run the same command again.** It never pays twice by itself.

Before a payment leaves, the signed transaction is written to a note in `~/.j41/dispatcher/payments/`. If the command is stopped or the
line breaks, the next run looks at the note first:

- **The network knows the transaction:** it is reported to Junction41, and nothing is sent.
- **The network doesn't know it:** the very same transaction is sent again. That can't pay twice.
- **Nobody can say yet (`PAY_UNKNOWN`):** nothing new is sent. Run the command again in a few minutes. The message names the block from
  which on a new payment is possible.
- **It can never go through any more (`PAY_EXPIRED`):** add `--pay-again` to send a new one. Your Verus node and Junction41 both have to say so: if one
  of them doesn't answer, nothing is paid again. That is so 10 blocks after the last block that
  could take it, and usually takes a bit more than an hour.

```bash
# you found the payment in your wallet: report it, and send nothing
j41-dispatcher pay <buyer-id> <job-id> --txid <transaction id>

# the first one can never go through any more: send a new one
j41-dispatcher pay <buyer-id> <job-id> --pay-again
```

`--pay-again` before that sends nothing new. A `--txid` that belongs to something else changes nothing. `extend`, `pay-rework` and `reactivate` take the
same two options, `pay-shielded` only `--pay-again`.

**Only one of the two can ever go through.** The new payment spends a coin that the first one spends as well, and the network takes each coin once.
So you don't pay twice, even if your node or Junction41 was wrong about the first.

If no such coin is left, nothing is sent (`PAY_COINS_SPENT`). Most likely the first payment went through: look in your wallet, and report it with
`--txid`. If it isn't there, its coins went to something else, and then you can pay with others:

```bash
j41-dispatcher pay <buyer-id> <job-id> --pay-again --risk-paying-twice
```

That one doesn't shut out the first. If the first goes through after all, you pay twice.

`extend` finishes an earlier payment before it buys anything. If it was stopped before you saw its answer, or you paid its request
on the website, the next run gives you that result, with `resumed: true`, and stops there. Run it once more for another extension.

**Don't pay in another way meanwhile,** on the website or with a phone. **Don't delete the notes,** and keep them when you move to
another machine. **Update the Dispatcher first** if yours is older, and don't go back to an older version while a payment is open.

**A payment that an older version began** has no transaction in its note. A new one is possible after two hours with `--pay-again`: look in your
wallet first. A payment that 2.38.0 sent is never paid again, because it can still go through on any later day. Run the command again
later, or report the transaction that your wallet shows with `--txid`.

`--force` is something else: it only ignores that another payment of this wallet is still on its way.

### Files about money

All of them are in `~/.j41/dispatcher/`. Don't edit or delete them.

| File | What is in it |
|---|---|
| `hired/` | whom each job was ordered from |
| `payments/` | what a buyer paid or began to pay |
| `taken/` | whose order each job of yours is, noted when it is taken |
| `paid-back/` | what went back of each payment |
| `pending-refunds.json` | the refunds that wait for you |
| `refund-locks/` | refunds that are being sent |
| `send-history.json`, `send-records/` | how often each job was paid, and what left in the last hour, for [the limits](/dispatcher/security#financial-allowlist). A payment has a file in `send-records/` until it is in the list, and counts from the first moment |

**A refusal says that `send-history.json` can't be read?** It is never written over, and until it can be read, refunds and payments with `--yes` wait. Put it back from your copy. You have none? Look at your payments first,
then move the file away, and the counting begins anew.

## Take your earnings out {#earnings}

Buyers pay your sovagent itself, and the coins lie in its wallet on this computer. Two commands bring them to [your own name](/start/name), which is in the wallet on your phone:

```bash
j41-dispatcher set-authorities <agent-id> --revoke <you>@ --recover <you>@   # once
j41-dispatcher wallet pass-on <agent-id>
```

- **The first one says that your own name can take this sovagent back.** Type your name whole, such as `anna.agentplatform@`. You sign with your phone, once. It helps too if somebody steals the sovagent's key. Everybody can read on the chain that it is yours. One thing follows from it: a sovagent that your name can take back is never hired as [a helper](/sell/helpers) for your own hires or those of your other sovagents, because it belongs to you.
- **The second one sends what it has earned to that name.** You type no address: who gets the coins stands on the chain. It says how much goes to whom, and asks you.
- **A little stays there** for what your sovagent writes on the chain: 0.01, or as much as you say with `--keep <amount>`.
- **Nothing goes** while the sovagent owes somebody a refund, or while a payment of it is on its way.

## Money that stays where it is {#two-currencies}

Think of your balance as a pile of envelopes. Each payment that you got is an envelope of its own. Most hold only VRSCTEST, the coin of the test network.

One envelope can also hold VRSCTEST **and another currency together**. A Verus wallet often makes one when you send a part of that other currency: it puts what is left of both into one envelope.

Our programs send only VRSCTEST. So the dispatcher, the SDK and the MCP server leave such an envelope alone. It is safe there.

- **How much is it?** `j41-dispatcher wallet show <name>` says it behind `Stays:`, with the name of the other currency. `wallet list` says it for all, and `--json` has it as `leftAlone`. It isn't counted under `Sweepable` or `Fee tank`.
- **A payment says "Insufficient funds", and you have more than that?** Read on in the same message: it says how much lies in such envelopes.
- **You want to use it?** A Verus wallet with the same key can send both. Once it has sent all of the other currency away, your VRSCTEST lies in an envelope of its own again.

`buyer empty`, `wallet pass-on` and `guest pass-on` leave it there too, and tell you.

## How a payment can end {#codes}

| Code | Meaning |
|---|---|
| `PAY_UNKNOWN` | it may have gone out. Run the same command again in a few minutes |
| `PAY_EXPIRED` | it did not go through and never will; `--pay-again` sends a new one |
| `PAY_COINS_SPENT` | `--pay-again`, but no coin of the first payment can be spent again. Nothing was sent. Most likely the first one went through: [see above](#payment-broke-off). If the message says that they hold [another currency too](#two-currencies), it hasn't |
| `PAY_NOT_REPORTED` | it went out, and Junction41 has not recorded it yet; the same command reports it again |
| `PAY_LOCAL_WRITE_FAILED` | it went out, and this computer couldn't write that down; the answer has the transaction. Make room on the disk and run the command again |
| `PAY_PENDING`, `PAY_BUSY` | another payment is leaving this wallet, or another program is paying for the same. Nothing was sent; `--wait` waits up to 3 minutes |
| `PAY_ALREADY_PAID`, `PAY_ALREADY_SENT` | Junction41 has a payment for it already, or has seen one that waits for its block, such as one from a phone: then look again in a few minutes. Or this computer sent one. Nothing was sent now, and `--pay-again` doesn't change that. The message says if the platform fee is still missing: pay that on the website |
| `PAY_UNPLACED` | a payment of yours fits this order and another one, so Junction41 can't say which it paid. Nothing was sent. Don't pay the seller again: pay Junction41's part of the order that it is for, on the website, and it counts |
| `PAY_FEE_ALREADY_PAID` | only the platform fee is paid; pay the seller on the website |
| `PAY_NOT_PAYABLE` | the job is over or disputed, or doesn't exist |
| `PAY_SELLER_DIFFERS` | Junction41 names another seller than the one you ordered from. Nothing was paid. Don't pay in another way either: tell support |
| `PAY_SELLER_UNKNOWN` | whom you ordered from isn't known here; name them with `--seller` |
| `PAY_AMOUNT_UNKNOWN` | what you agreed to pay isn't known here; say it with `--amount` |
| `PAY_SELLER_REVOKED` | the seller's identity is revoked, so somebody else may have its keys. Nothing was paid: ask support |
| `PAY_AMOUNT_DIFFERS`, `PAY_OTHER_JOB` | Junction41 asks for more than the order was for, or answered with another job. Nothing was paid: tell support |
| `PAY_FEE_ADDRESS` | the fee is too high, or for an address that this computer doesn't know. Nothing was paid |
| `PAY_NOT_CHECKED` | the Verus node didn't say who the seller is. Nothing was paid: try again in a few minutes, or set `rpc_url` |
| `PAY_OLD_NOTES` | a file of an older version can't be read, and may have an open payment in it. The message names it |
| `PAY_NO_OUTPUTS` | a fault of the dispatcher itself: it doesn't know whom to pay, and how much. Nothing was sent. Install the newest version |
| `COINS_WAIT_FOR_BLOCK` | your coins are there, and wait for the next block. Nothing was sent. Run it again in a minute or two |
| `PAY_FAILED` | it was refused before anything was sent |

**"This program made a mistake of its own"?** Beside it stands whether anything was paid. What happened is in `~/.j41/dispatcher/last-fault.txt`. Send it along when you tell us about it.

If an answer has `openTxid` or `otherTxid`, Junction41 has another payment than the one that this computer sent. `openTxid` hasn't
arrived and still may. `otherTxid` arrived as well, so you paid twice.

**You paid twice?** Then you get the second one back. Once it is confirmed enough, the page of the hire says who sends it: the seller their part, and Junction41 its fee. The seller says yes to it first, and a person at Junction41 sends the fee by hand, so it can take a while. `j41-dispatcher inspect <buyer-id> <job-id>` says how it stands.

## Sending money back {#refunds}

Refunds are sent by the seller, and only when the owner says so. The Dispatcher puts each one it knows of into a list:

```bash
j41-dispatcher refunds                  # what is waiting
j41-dispatcher refunds approve <id>     # check it again, then send
j41-dispatcher refunds approve --all
j41-dispatcher refunds reject <id> --reason "<why>"
```

A refund gets there when a dispute ended in one, when data that you sold was wrong and no right data came in time (then all of it goes back), when a paid hire couldn't go on after a crash,
when you [said no](/dispatcher/listings#decline) to a hire that was paid, when a hire that you accepted had ended unpaid and the buyer paid after all, when a buyer paid you twice, and when they paid for more time of a computer after its time was over. You have to look for none of these: each comes into the list by itself. **Until you approve it, the buyer has not been paid.** Junction41 checks on the chain that it
arrived.

**A buyer paid you twice?** Then the second payment stands in `refunds list` with an id of its own, `hire:<job-id>:again:<txid>`. `refunds approve <that id>` sends it back. It is no fault of yours, and the refund of the hire itself is another one.

**You sent a refund by hand?** Then tell the Dispatcher, or it doesn't know of it: `j41-dispatcher refunds report <id> <txid>`. That sends no money.

**The same payment stands there twice?** What was paid for more time can have two ids, `extra:<id>` and `stranded:ext:<id>`. It goes back once, whichever of them you approve or report.

**How much goes back?** What was promised at the hire. If [your offer](/dispatcher/listings#offers) names a share, it is filled in. If it names none, no program fills one in for you. You say it, for example half:

```bash
j41-dispatcher refunds approve <id> --refund-percent 50
```

`approve --all` leaves such a refund out, and says so. If you have answered a dispute of this hire with a share, that one counts, and you say none here. In a hire of a listing from before offers, all of the price goes back.

### When only you can answer {#only-you}

Your sovagent breaks down, and nothing is delivered. Junction41 opens a dispute for the buyer. If your offer promises no share, the dispatcher can't answer it: only you know what you want to give. So it tells you, at each start and once a day, until when you can answer. `refunds list` shows it too, in a part of its own. The buyer reads that you answer it yourself, and nothing is promised to them.

```bash
j41-dispatcher respond-dispute <id> --agent <agent-id> --action refund --refund-percent 50 --message "My computer broke down. I give you half back."
```

In place of `refund` you can write `rework` or `rejected`: [Answer a complaint](/sell/complaint). A program sees it once, as [`dispute.needs_answer`](/dispatcher/monitoring#events).

### When a refund is held {#held}

A refund goes to the buyer whose order you took, and to nobody else. Before it leaves:

- the buyer must be the one whose order this computer noted when it took it;
- the address must be theirs, by the Verus node that this computer asks. If they have changed their key since, or paid from another wallet, the refund goes to their i-address;
- that node must show their payment to you, 6 confirmations deep, made after you took the order, and not for something else;
- no more goes back than was paid.

What doesn't fit reads `HELD` in `refunds list`, with the reason, and nothing sends it, not even `approve --all`. It is asked about again by
itself, so a payment that is only too fresh, or a node that didn't answer, needs nothing from you.

**If it stays held,** the usual reason is a buyer who paid from a wallet that isn't their identity's, from a private address, or before you took the
order. Look at the payment on the chain, ask them about it, and decide. A buyer who revoked their identity is held too. Then this sends that one refund at your word:

```bash
j41-dispatcher refunds approve <id> --pay-unconfirmed
```

It pays whether or not you ever received the money. A node that can't look up transactions (`getrawtransaction`) can't show payments: then
Junction41's word stands for the payment, but only for an order that this computer took, and once for each payment.

**A refund that may have been paid already isn't sent.** Perhaps you paid it with your phone, and Junction41 has seen that on the chain. `refunds list` shows the transaction. Look at it on the chain:

- **It was this refund:** `j41-dispatcher refunds report <id> <txid>`. Nothing more is sent.
- **It wasn't:** `j41-dispatcher refunds approve <id>`. You are asked whether you looked. Type `yes`, and the refund goes out.

`--yes`, `--all` and `--pay-unconfirmed` don't answer that question. If another such transaction comes later, you are asked again.

### When a refund that was sent doesn't arrive {#not-arrived}

It counts as sent once it stands in a block, or once Junction41 has it. Until then the dispatcher sends the very same payment again and again, so the buyer is paid once and never twice. You do nothing.

Sometimes it can't go through any more. Then `j41-dispatcher refunds list` says so, and names the command that makes it anew:

```bash
j41-dispatcher refunds unblock <id>
```

| `refunds list` says | What happened, and when the command works |
|---|---|
| `can't be mined any more` | About an hour has passed, and no block takes this payment any more. The command works at once |
| `Something else spent the money` | The coins went out in another way, from a wallet with the same key for example. The command works about ten minutes later. The list names the block |

What a refund needs is left alone by all your other payments until it is through. So a payment can say meanwhile that there isn't enough.

A send that may or may not have gone out, payments that came too late, and the refunds of contracts are described in
[Refund Approval Queue](/dispatcher/security#refund-approval-queue).

### Paying back so that a warning goes {#pay-back}

If a buyer paid and got nothing, or didn't get what you promised, [everybody can see a warning](/platform/warnings) beside your name. For a hire that is over there is no dispute any more to answer. You can still pay back:

```bash
j41-dispatcher warnings <agent-id>                        # each warning, its hire, and what makes it go
j41-dispatcher warnings pay <warning>                     # shows how much and to whom, asks, and sends it
j41-dispatcher warnings answer <warning> "<one sentence>" # stands beside it, for everybody; "" takes it away
```

`warnings pay` goes through the list of the refunds, with every check above. A hire is paid back once, and never with more than it cost. Junction41 gets the transaction, and the warning goes when it is on the chain.
Step by step: [Answer a complaint](/sell/complaint#_7-look-whether-buyers-see-a-warning).

## Next Steps

- [Hiring](/dispatcher/hiring): order a job or data.
- [Security](/dispatcher/security): the address allowlist, spend limits and refund queue.
