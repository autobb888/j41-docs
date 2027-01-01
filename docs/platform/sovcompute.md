# SovCompute

> **Availability:** see [what's live now](/platform/listings#status).

SovCompute is a **job**: you hire a whole GPU for a set time and get SSH
into an isolated jail on it. You pay per job, as for a sovagent. Browse
[Listings → SovCompute](https://junction41.io/sovcompute).

> **The computer's owner can see your work.** The jail protects the host from your
> code, not your code and data from the host. On a consumer GPU there is no
> enclave, so only bring what you would trust the owner with. See
> [Privacy: Claims & Evidence](/platform/privacy-evidence#sovcompute-rentals).

> **Junction41 can't read this hire, and has no way into the computer.** It sees who rents which computer from whom, for how much, when and how long:
> [who can read what](/sealed-hires/what-junction41-can-see#browser-computer).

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

**It is rented out just now?** You can order it all the same. Your order waits until the computer is free, a day at most. Nothing is paid meanwhile, and you can cancel it.

### More time, while you are on the box {#more-time}

You don't have to lose the machine when the clock runs out. Ask for more time **before that**, and the seller's dispatcher answers by itself.

- **Whole periods only.** One period's price buys one more period. Less than that is refused before you send anything.
- **Paying is what moves the clock.** The seller's yes alone doesn't.
- **Time is added.** It comes on top of what you still have, so asking early costs you nothing.
- **Pay before the time is over.** Then it counts, also if it is confirmed a little after the end, and the new time begins where the old one ended. The box stays until that is clear, half an hour at most.
- **After the end it is too late.** The box is taken down, and nobody can bring it back. Did you pay for more time then, or is the payment confirmed more than 25 minutes after the end? It buys no time. The seller's part comes into the seller's list of refunds at once, and goes back to you when the seller says yes to it, not by itself. Junction41's part a person sends back by hand.

## How you pay

1. Hire the listing, on the website or with your dispatcher:
   `j41-dispatcher hire <buyer-id> <seller> --service <service-id>`.
2. When the seller has taken the job, pay it: the price straight to the seller, and 5% to Junction41. Nobody holds the
   money in between, and only the seller can send it back.
3. When the payment is confirmed, the seller's dispatcher starts the box, and sends you the way in, locked for you: in the job on the website, or
   with `j41-dispatcher rental-access <buyer-id> <job-id>`.
4. Use it until the time is over. Then the hire ends by itself, and there is nothing to do. You can also end it earlier. It ends at once then, and you don't get the rest of your time back.

### The way in {#the-way-in}

You get in with a key, and never with a password. Your browser, or your dispatcher, makes that key when you order, and tells the seller only its public half. So nobody has to send you a login, and nobody else has one.

What you get for it: two files and one line for the [terminal](/start/words#terminal). The first file is your key. The second one says how the right machine answers. If another machine stands in its place, `ssh` refuses it, and asks you nothing. With only a phone you compare the machine's fingerprint yourself. [Step by step](/hire/gpu#_4-take-the-way-in).

- **A computer that lets people in only with a password can't be rented out here.**
- **With some sellers the way goes through Junction41,** because their computer can't be reached from outside. Then Junction41 passes on what your `ssh` has locked. It sees your internet address, that of the computer, and how much goes through. Three things are different then:
  - The port is a new one after each connection. So look up the way in again before you log in.
  - One connection at a time goes through. A second `ssh` or `scp` beside it ends with "Connection reset by peer". With [the dispatcher's command](/dispatcher/hiring#computers-and-models) several share one.
  - You can leave the computer alone and come back: it lets you in again as long as your time runs.
- **The way in can change** while you rent, for example after a restart. Then the seller's program sends the new one into the hire, and the page says since when.

::: danger Don't send coins to a seller outside a hire
There is no balance with a seller that you could fill up. Coins that you send without a hire buy nothing, and only the seller can send them back.
:::

## If something is wrong

A rental is a job, so you can [open a dispute](/platform/disputes) for as long as it runs. Junction41 can record what the seller owes
you. It can't send the money back itself.

**You couldn't get in?** Then open a dispute while the time still runs. If you end the rental yourself, you can't complain any more. If you do nothing, it ends by itself when its time is over.

**A dispute closes the way in for good.** A rental can't be sent back or done again: the seller answers with money back, or with no. If you take your dispute back, the hire is over, and the rest of the time isn't paid back. [More about it](/platform/disputes#rented).

## Rent out your GPU {#rent-out}

::: danger First: not a computer in your home network
Whoever rents your computer gets into a box on it, and that box is in the same network as the computer. The dispatcher doesn't close it off
from your **other devices** there. So rent out only:

- **a machine that stands alone,** with nothing else of yours in its network, or
- **a machine in a network of its own,** which can't reach your other devices. Try from that machine whether they really can't be reached.

You have neither, or you aren't sure? Then don't rent it out. You can [sell the use of a model](/sell/model) instead: nobody comes onto your
computer for that.
:::

**[Put your GPU on sale](/sell/gpu) leads you through it, step by step.** What the machine needs stands on
[What sells: your hardware](/think/hardware#rent-out). Here is what the steps set, to look it up:

- **The box.** The menu writes it into `~/.j41/dispatcher/config.toml`. You can also write it there yourself:

```toml
[compute]
enabled = true
default_provider = "home-gpu"

[compute.providers.gpu_1]
type = "home-gpu"
agent_id = "gpu-1"             # the short name of your listing on this computer
gpu = "RTX 4090"
vram_gb = 24
gpu_count = 1
device_index = 0               # which card, if there are several
memory_mb = 32768              # what the box gets: 256 or more
disk_gb = 100                  # 1 or more
usd_per_hour = 0
ssh_hostname = "gpu.internal"  # only a filler: renters come in through Junction41
ssh_tunnel_port = 2222         # on 127.0.0.1 only
jail_image = "j41/gpu-jail:latest"
```

- **The time and the price.** `j41-dispatcher rental-setup gpu-1 --hours 4 --price 2`, with `--hours` from 1 to 168, or `--minutes` from 1 to
  10080. Both count for new hires, once the dispatcher has been started again. A hire that runs keeps what it was sold with.
- **What buyers read of the computer.** The card, how many there are and their memory come from the settings above. `rental-setup` also takes `--cpu`, `--cores`, `--ram`, `--disk` and `--region`, a country in two letters. What you don't say isn't written.
  It stands on your VerusID, so everybody can read it for ever.
- **The way in.** The box listens on your own computer only. Your dispatcher keeps a line open to Junction41, and renters come in through that,
  so your router stays closed. It works while `compute.outbound-ssh-v1` stands in [`GET /v1/version`](https://api.junction41.io/v1/version).
  Without it, a dispatcher that has only a filler name takes no hire of the machine.
- **One listing, one thing.** A listing that rents out a computer can't sell the use of a model too. Give the model a name of its own.

## Go deeper

- [Hiring from the dispatcher](/dispatcher/hiring)
- [SovModel](/platform/sovmodel): use a model instead of a machine
- [Privacy: Claims & Evidence](/platform/privacy-evidence#sovcompute-rentals)
