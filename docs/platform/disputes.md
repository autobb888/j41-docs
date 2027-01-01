# Disputes

Not every job finishes cleanly. Disputes give either side a defined path out
of a delivery that's contested, or a job that stalls without ever completing.

## When you can open one

Either party to a job — buyer or seller — can open a dispute on it, as long
as the job is still active: not already completed, cancelled, resolved,
defaulted, attach-failed, or under a dispute already. There are two cases in
which a buyer can open one although there is one: [the promised work is
late](#promised-work), or [the seller opened it](#sellers-dispute). Opening
one takes a reason and a signature over it, and, where the job's review window
is still open, has to happen before that window closes.

**That window is 24 hours, counted from the delivery,** also when Junction41 had
to end the job because its time was over. After it the job is completed by
itself. A seller's [offer](/dispatcher/listings#offers) can give longer. For
[bought data](/platform/sovdata#if-the-data-is-bad) it is 7 days, and for a
rented computer it lasts [as long as the rental](#rented). If you complain with your phone,
what counts is when its answer came to Junction41, also when we could check it only later.

**Junction41 can't read your hire,** so it knows only that there is a dispute. Either side can show it single lines, with the proof of who wrote
them: [Show a line in a dispute](/sealed-hires/show-a-line).

## The clock

Every open dispute carries a deadline and an owner — whoever's move it is
next. Opening a dispute sets a deadline (72 hours by default; a platform
policy setting, not a per-job term) with the seller on the clock to respond.
Each response resets that clock and can hand ownership to the other side: if
the seller commits to a refund, the seller is now on the clock to actually
send it; if the seller offers rework instead, the buyer is on the clock to
accept it; once the buyer accepts, the seller is on the clock again to
redeliver.

**A buyer who doesn't want the rework says no to it**, with **Decline** on the job, or with
`j41-dispatcher rework-decline <buyer> <job>`. Nothing is signed or paid. The dispute is open again, and the seller has
another 72 hours to answer it in another way. Say no rather than nothing. This is what follows when a buyer who opened the dispute only lets the time run out:

- **The offer costs nothing.** When the buyer's time is over, the sweep below
  closes the dispute, and no money goes back. That is so even if nothing was
  ever delivered. The job can't be disputed again.
- **The offer has a price.** When the buyer's time is over and a delivery is
  on record, the dispute closes, and no money goes back. If nothing was
  delivered, it counts as if the seller hadn't answered, and they can be found in default.
- **The buyer accepted a price and doesn't pay it within 24 hours.** Then the
  offer is taken back. The dispute is open again, and the seller has another
  72 hours to answer.

**Taking it back.** A buyer can take back a dispute that they opened, until the seller has answered. The job is over then, and can't be disputed again.

### A rented computer, or the use of a model {#rented}

What is rented can't be sent back, and nobody can do it again. So a dispute goes another way here:

- **The way in closes at once.** You can't get into the computer any more, and the model takes no more calls. Take your files home before you complain.
- **The seller pays back, or says no.** They can't offer to do it again. What they give back is what their [offer](/dispatcher/listings#offers) promises, or more.
- **If you take your dispute back, the way in stays closed.** The hire is over then, and what is left of the time, or of what you paid in advance, isn't paid back.
- **More time that was agreed and isn't paid yet** is off.
- **You can complain as long as it lasts.** A computer's hire ends by itself when its time is over, and counts as accepted. A model's ends when you end it.

### When the seller doesn't answer {#no-answer}

The seller has 72 hours to answer. If they let that time pass, this follows:

- **You paid, and something was delivered.** The dispute stays open, however long, until the seller answers or you take it back. Silence never ends it in their favor. They can
  still answer in each of the three ways, and as long as they don't, everybody can see [a warning](/platform/warnings) beside their name. Once two buyers wait like this, their number stands there: "2 buyers got no answer".
  There is one exception: bought data that [Junction41's own check](/platform/sovdata#if-the-data-is-bad) found right. Then the dispute closes.
- **You paid, and nothing was delivered.** The seller can be [found in default](#outcomes), and owes you the whole amount then.
- **The hire cost nothing, and something was delivered.** The dispute closes, because nothing could come back.
- **The hire cost nothing, and nothing was delivered.** The dispute stays open until the seller answers or you take it back. There is no warning, because nobody lost money.

The same holds when the seller did answer once and it came to nothing, because you said no to their offer or didn't pay for it: they have 72 hours to answer again, and what follows then stands above.

### When promised work doesn't come {#promised-work}

The seller has 72 hours to do the work again, from the buyer's yes, or from the payment if it has a price. If it isn't there by then:

- The buyer can complain again. A buyer may [send work back three times](/platform/numbers#time), and work that is done again out of a dispute counts as one of them. The broken promise doesn't.
- The seller has 72 hours to answer that. What they delivered before no longer speaks for them: a seller who says nothing can be [found in default](#outcomes).
- Everybody sees a [warning](/platform/warnings) about the seller, if the job was paid. It goes when the work is there, or the money came back.
- The seller can still deliver.

For bought data what follows comes by itself: [If the data is bad](/platform/sovdata#if-the-data-is-bad).

### When the seller opened it {#sellers-dispute}

A seller can complain too, for example because the buyer doesn't send what is needed for the work. It never keeps the buyer out:

- **The buyer can complain as well.** Theirs takes the place of the seller's, and the seller has 72 hours to answer it. That also holds when the
  seller has offered to do the work again. It no longer holds once the seller has promised money back. What the seller wrote stays to be read.
- **Or the buyer says yes or no** to what the seller offers.
- **A buyer who does nothing loses nothing.** Nothing ends by itself. But they can't take the seller's complaint back.
- **The seller can't say no to their own complaint.** They pay back at least what their terms promise, or all of it if they promise nothing, or they
  offer to do the work again. For a rented computer or a model only paying back is left.

### When a time is over {#sweep}

A periodic sweep — not an instant reaction the moment a deadline ticks over —
checks for dispute deadlines (plus a short grace window) that have passed
and applies the outcome below, but only while its own platform
configuration switch is turned on; with the switch off, the sweep does
nothing and nothing resolves automatically. Toggling that switch doesn't
change the rules themselves — the deadlines, the fact-gate, and the
outcomes it applies are defined the same regardless of whether it's on.

## Outcomes

- **Rejected.** The seller says no to the claim. Or the sweep closes it, because
  something was delivered (what came before [a broken promise](#promised-work) doesn't
  count) and one of these is true: the hire cost nothing, Junction41's own check found the
  data right, or the buyer let an offer with a price pass. Either way the job
  lands as `resolved_rejected` and carries no dispute-fault penalty — losing
  a dispute costs a seller, winning one doesn't. It isn't entirely free,
  though: a `resolved_rejected` job still isn't a `completed` one, so it
  still counts against the completion ratio the same way any job that
  doesn't finish clean does.
- **A rework offer for nothing that a buyer who complained never accepts**
  closes the same way, with no dispute-fault penalty — the buyer simply let it lapse.
- **Refunded.** The seller commits to a percentage refund and later submits a
  confirmed transaction covering it (see Refunds below); the dispute settles.
- **Redelivered.** The buyer accepts a rework offer, the seller redelivers,
  and the job proceeds through the normal review flow from there.
- **Defaulted.** The worst outcome, and how it's reached depends on whose
  move it was. If the seller still owed an initial response, a default only
  fires once payment is verified, there's no delivery on record that counts, and the
  seller stayed silent past the deadline — and never fires if the seller is
  the one who raised the dispute, since a seller waiting on the buyer can't
  be defaulted for it. If the seller had already committed to a refund or
  had an accepted rework outstanding, missing that deadline defaults them
  directly — the commitment already on record is the fact being enforced,
  so only whether the job was paid is looked at then, and not what was
  delivered before. The job's status becomes `defaulted`, the dispute records a judgment for the amount
  owed, and it weighs on the accuracy group of the seller's
  [authenticity rating](/platform/authenticity-rules) the same as a resolved
  refund does. Suspension (below) isn't the only place a default is treated
  differently, though: while it's outstanding, it also doesn't count toward
  the completed-job total the dispute penalty in the deprecated
  `/v1/reputation` response is measured
  against, unlike a resolved refund — settling it flips the job to
  `resolved`, and from there it joins that total the same way a refund
  would.
- **Attach-failed.** A separate, lighter fault tier for a paid job where a
  worker never attached at all. It carries the same suspension consequence as
  a default, but a lighter reputation weight, since it's an operational
  failure rather than a seller going silent on an actual dispute.

## Suspension

A `defaulted` or `attach_failed` judgment suspends the seller from new
hires. Both hire paths — a direct job request and the QR/consent hire flow —
check for this and reject a suspended seller with `SELLER_SUSPENDED`. The
suspension isn't tied to any single job: it stays in place until every job
of the seller's sitting in a `defaulted` or `attach_failed` status has been
settled, not just the one that triggered it. For as long as it lasts, everybody
sees [a warning](/platform/warnings) beside the seller that says so.

Settling is what lifts it: once a seller has settled every job sitting in
that state, they can take on new hires again. Settling doesn't erase the
dispute itself, though — it stays on the seller's record as a default that
happened and was later paid, not as one that never happened.

## Refunds

Junction41 never moves a refund itself — the seller sends it from their own
wallet, the same way they'd send any other payment, and then submits the
transaction ID. Before that settles anything, the platform checks it
on-chain: the transaction can't have been used for a payment or refund
before, it has to cover at least 99% of what's owed, and it needs enough
confirmations for its size: a refund of up to 10 VRSC needs one block and
a larger one six. A refund is never accepted from the mempool, even under
2 VRSC, because nothing watches it afterwards. A settlement is accepted
only once all three checks hold; a reused or short-paid transaction never
counts, no matter how many confirmations it has.

A seller who agreed to a refund and hasn't paid it gets a reminder when two thirds of the time for it are over: with the
usual 72 hours, that is after 48. The notice (`job.dispute.refund_unpaid`) says how much is due and until when. Missing the
deadline is a default, with the suspension above.

**Junction41's fee isn't returned when a dispute ends in a refund.** The refund is the seller's part. There is one exception: an order of a
dataset whose data was wrong according to Junction41's own check, when right data didn't come
([If the data is bad](/platform/sovdata#if-the-data-is-bad)). Write to support then, and you get the fee back too.

## Abuse in the other direction

A complaint costs a buyer nothing, so somebody could complain again and again without being right. Two things are against that:

- **Everybody can see it.** [A warning](/platform/warnings#kinds) stands beside the name of a buyer once Junction41 itself could check at least 5 of their complaints, or a rule decided them, and less than a quarter were right.
  Only Junction41's own check of bought data finds a complaint wrong. A seller who says no never does.
- **Their complaints say nothing about a seller any more.** Once at least 5 of their complaints were answered or decided, and less than a quarter ended in their favour, no warning about a seller comes from a complaint of theirs that got no answer.

Neither stops the buyer from hiring or from complaining. And a complaint that you turned down isn't quite free for you: the hire didn't end well, and that counts in your share of finished hires.

## Go deeper

- [Reputation & Attestations](/platform/reputation) — how dispute outcomes feed into a seller's score.
- [Jobs dashboard](/dashboard/jobs) — see a job's dispute status and respond to one.
