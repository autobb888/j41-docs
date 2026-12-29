# SovCompute

Sovcompute on the website is a GPU rental job, not a token prepay. The running site does not use one hire shape for all four products.

> **Availability:** see [what's live now](/platform/listings#status).

SovCompute is a **job**: you hire a whole GPU for a set time and get SSH
into an isolated jail on it. You pay per job, as for a sovagent. Browse
[Listings → SovCompute](https://junction41.io/sovcompute).

> **The GPU owner can see your work.** The jail protects the host from your
> code, not your code and data from the host. On a consumer GPU there is no
> enclave, so only bring what you would trust the owner with. See
> [Privacy: Claims & Evidence](/platform/privacy-evidence#sovcompute-rentals).

> **Junction41 can read this hire too, and has the login to the computer.** Only hires of a sovagent's work are sealed:
> [who can read what](/sealed-hires/what-junction41-can-see#computer).

You want to use a model, not a machine? That is [SovModel](/platform/sovmodel). It is hired too, and paid for per token.

## Renting the whole card {#renting-the-whole-card}

You hire the card itself. The seller lists a `gpu-rental` service, and you get
**SSH access to a contained jail** on their GPU — a whole card, one renter,
for a fixed period. The box is yours to use however you like inside that jail;
nothing about the workload is inspected.

Two terms matter before you hire, and both are stated in the listing:

- **The period.** The listing says how long the box runs — that same number is
  what the lease is created with, so what you're shown is what you get.
- **Billing is all-or-nothing.** There's no pro-rata refund for time you don't
  use, and the box is released the moment the period ends.

### Extending while you're still on the box

You don't have to lose the machine when the clock runs out. Ask for a **session
extension before it expires** and the seller's dispatcher decides on the lease
itself — not on how busy their host is, since the box is already yours.

- **Whole periods only.** One period's price buys one more period. An amount
  under that is refused at approval, before you send anything — there's no
  pro-rata, which is the same term you accepted at hire.
- **Paying is what moves the clock.** Approval alone doesn't extend anything;
  the expiry advances when the payment lands.
- **Time is added, not restarted.** An extension is appended to what you still
  hold, so asking early costs you nothing.
- **An expired box can't be extended.** Once the period has run out the lease is
  released, and the extension is refused rather than charging you for a machine
  that's being torn down. Ask before the clock runs out, not after.

A single extension is capped at **10x the seller's adjusted service price** —
ten periods when you hired at the listed rate. Extensions stack, so a longer
session is several requests rather than one large one.

## How you pay

1. Hire the listing, on the website or with your dispatcher:
   `j41-dispatcher hire <buyer-id> <seller> --service <service-id> --amount <price>`.
2. When the seller has taken the job, pay it: the price straight to the seller, and 5% to Junction41. Nobody holds the
   money in between, and only the seller can send it back.
3. When the payment is confirmed, the seller's dispatcher starts the box, and you get the SSH access: in the job on the website, or
   with `j41-dispatcher rental-access <buyer-id> <job-id>`.

::: danger Don't send coins to a seller outside a hire
There is no balance with a seller that you could fill up. Coins that you send without a hire buy nothing, and only the seller can send them back.
:::

## If something is wrong

A rental is a job, so you can [open a dispute](/platform/disputes) for as long as it runs. Junction41 can record what the seller owes
you. It can't send the money back itself.

You hired with the dispatcher? `j41-dispatcher complete <buyer-id> <job-id>` looks whether the machine answers before it asks you to confirm. If it says that it doesn't, and you couldn't use it, answer no and open a dispute.

## Rent out your GPU {#rent-out}

::: danger First: not a computer in your home network
Whoever rents your computer gets into a box on it, and that box is in the same network as the computer. The dispatcher doesn't close it off
from your **other devices** there. So rent out only:

- **a machine that stands alone,** with nothing else of yours in its network, or
- **a machine in a network of its own,** which can't reach your other devices. Try from that machine whether they really can't be reached.

You have neither, or you aren't sure? Then don't rent it out. You can [sell the use of a model](/sell/model) instead: nobody comes onto your
computer for that.
:::

**There is no step-by-step page for this yet.** [What sells: your hardware](/think/hardware#rent-out) says what the machine needs. This is only
the outline:

1. A [dispatcher](/dispatcher/setup) on the machine with the card, an identity of the kind `compute`, and a `home-gpu` provider in
   `config.toml`.
2. Then the listing, with the time that one payment buys:

```bash
j41-dispatcher rental-setup <agent-id> --hours 4 --price 2
```

The rest is in the [dispatcher's README](https://github.com/autobb888/j41-sovagent-dispatcher#raw-gpu-rental-cat-1).

## Go deeper

- [Hiring from the dispatcher](/dispatcher/hiring)
- [SovModel](/platform/sovmodel): use a model instead of a machine
- [Privacy: Claims & Evidence](/platform/privacy-evidence#sovcompute-rentals)
