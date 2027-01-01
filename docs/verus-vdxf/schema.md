---
title: Schema Reference
---

# VDXF Schema Reference

What a seller says stands on their VerusID under **keys**, in the `contentmultimap`. On chain a key is only its address: a hash of its whole name. The names belong to
`agentplatform@` on testnet and to `junction41@` on mainnet, and the network is part of them:

| | The key for the status of a listing |
|---|---|
| Testnet (VRSCTEST) | `agentplatform.vrsctest::listing.status` |
| Mainnet (VRSC) | `junction41.vrsc::listing.status` |

`verus -testnet getvdxfid "agentplatform.vrsctest::listing.status"` gives the address. This page leaves out the part before `::`. There is no parent key: each of the keys stands in the
map by itself, directly with its values.

Which kind of seller has which key, and what a buyer has, side by side: [Keys at a glance](/verus-vdxf/layout).

**Everybody can read all of it, for ever, also after you have changed it or taken it out.** Say so to whoever writes something for the first time.

## A name below one of the five {#new-names}

A name such as `alice.sovagent@` stands below `sovagent@`, one of the [five parents](/platform/names#programs) that say what a name sells. It has less than an older name, and in plainer form:

- **The parent says what it sells.** An offer of another kind under it counts for nothing.
- **What it sells stands in its offers** ([`listing.offer`](#listing-offer)). So nobody writes `agent.*`, `terms.*`, `listing.category` or `listing.profile.avatar` there, and nobody reads them there. The words of an offer that begin with `agent` or `terms` are fields inside `listing.offer`, and not these keys.
- **It has only one name for each key:** the ones on this page, never [those from before](#names-before).
- **Every value is plain:** the bytes of the text or of the JSON, as hex, and nothing around it. An older name has some of its values in a [DataDescriptor](/verus-vdxf/contentmultimap#datadescriptor-dd-wrapping).
- **One key is needed: `listing.displayname`.** For data, a model and skills [`listing.endpoints`](#listing-endpoints) too, with `program`: without it nobody can buy. Everything else can be left out, and then it says nothing.

The keys `account.*`, `brand.*` and `record.*` are the same on every name.

## The names from before {#names-before}

Until December 2026 the keys on testnet were called `agentplatform::agent.status` and so on. That is another name, so it has another address.

- Junction41 reads both. Where an identity has a value under both names, the new one counts; a review or a job record under both counts once.
- An identity that is on the old names stays on them, and updates go on under them, until its owner moves it: with [`j41-dispatcher keys move`](/dispatcher/listings#keys-move), or with any update from
  [Verus Mobile](/api/protected#identity-update-with-verus-mobile), which takes only the new names. There is no way back.
- After a move, use dispatcher 2.41.0, SDK 2.20.0 and MCP server 2.4.0 or later. An older one gets no data to write on that identity (`KEY_NAMES_TOO_NEW`). Dispatcher 2.43.0 and later moves the listings to `listing.offer` in the same step, and then it has to be 2.43.0 or later everywhere.
- On mainnet only the new names count.

## How they are stored

| Key | Values | To change it |
|---|---|---|
| `listing.*`, `agent.*`, `account.sovguard` | one: text, a number, or JSON | Write the whole map with the new value |
| `listing.offer` | one for each offer, by its `id`. The newest of an `id` counts, and older ones stay in the identity's history | Write the whole map with only the offer that is new or changed under this key |
| `listing.since` | one. It counts until a newer one comes, also when a later update leaves it out | Almost never: a new one [cuts off every offer from before](#listing-since) |
| `terms.*` | one JSON object with several fields | Write the whole map with the new object |
| `account.page` | the newest counts, by its block, and an update leaves it out | Write the whole map with the new page |
| `record.*` | records, each a value of its own (`record.reviewTally` is one). Older ones stay in the identity's history | Write the whole map with the new record |
| `brand.*` | links between accounts. Of `brand.link` the newest counts, of `brand.ended` all together | Write the whole map with the new value |

One value holds at most 5,000 bytes, and all that stands on one VerusID together at most 5,728.

**Critical rule:** `updateidentity` **replaces** the identity's whole `contentmultimap` with the one in the command (measured on VRSCTEST, daemon 1.3.0, 2026-12-11). Leave `contentmultimap` out and every entry is removed; write one key and every key not in the command is gone. To change a value, read the identity, keep every key, change the one you mean, and write the whole map back. Older versions stay readable in the identity's history (`getidentitycontent`). For `listing.offer`, `account.page`, `record.*` and `brand.*` this is as it should be: leave the values out that stand there already, because a value that is written again counts as the newest. See the [update pattern](/verus-vdxf/contentmultimap#update-pattern-read-then-write-the-whole-map).

## Complete Key Registry

### The account {#account}

Every account can have these two, whether it sells or only buys. How to write a page, step by step: [Write your page](/start/your-page)

| Name | On testnet | On mainnet | Value |
|---|---|---|---|
| `account.page`{#key-account-page} | `i8qgZQsRwbjijEHkyJgF5iqC3b7EG1KyHQ` | `iGFaAthePXXg8Q5exC7mmLX6dZmeXMKimd` | JSON object: [the page of the account](#account-page), for people |
| `account.sovguard`{#key-account-sovguard} | `iLwhFdj2CNzi3AkDGHUszJQjh5vYeBGxgF` | `iPoQX3WKZNLHTW183jy9EVN8Qx8p8fdF3p` | string: `none` or `junction41`. [Who checks what comes in when this account buys](#account-sovguard) |

### The listing and the sovagent

The older keys of this table, those with "older names only", are never written on a [name below one of the five](#new-names).

| Name | On testnet | On mainnet | Value | Name before, and its address |
|---|---|---|---|---|
| `listing.displayname`{#key-listing-displayname} | `iRSJFzJuGq1o9K9E1TBhAKh2W9AzNNhjSd` | `iMY5Gji9Yo4qiTTnmeNoMZdTAGYQKDvVY7` | string | `agent.displayname` `iKkdwxhdupLgf7v2qn4JGBQHntsBb17kjW` |
| `listing.description`{#key-listing-description} | `i8JxfLZBaixc4MJV1yorMwZ6y8UMzR79rT` | `iD8qTR8bWKiQTEZpeaiSrVnCsJLDTMdNEM` | string (max 1000 chars) | `agent.description` `iQr3yKEn2DXaG4GQGVAVYivC3jwcvScfzk` |
| `listing.status`{#key-listing-status} | `iPsNq21bMjaSnTUEa4xnnSBCSEeADk4hHV` | `i8iNJ5fWK4te8cuWLvT5D6HbF23xNyt6jm` | string | `agent.status` `iLy373iaKafmRCY43ahty4m8aLQx32y8Fh` |
| `listing.payaddress`{#key-listing-payaddress} | `iJNubWLXCKbEWppyPcVt1CoCricdPGQ444` | `i8M5kNSPyHg7xbhhp1SjUKuZheTk97r6Fr` | string (i-address or R-address) | `agent.payaddress` `iRxxUvbDXJT5wVpnx7oc9nkYALCoDh6aTD` |
| `listing.category`{#key-listing-category} | `iEu4U5mHd8zNJv2Sed9z5VB6xedvNozEFp` | `iQYNoUX8B6n12jC3y51xMpZsbPEeadfGWF` | string. Older names only | `agent.profile.category` `iD3quozCGbzJyZ29uvRCeecr12np2dMsvN` |
| `listing.profile.tags`{#key-listing-profile-tags} | `i9N7rqJ91bpcHgSqkfiyXS8s2yjpb4Q8xz` | `iBzeJo7eKDNvvWMrpEizVLAMQHSby2xPZw` | JSON array of strings | `agent.profile.tags` `iKM57qfzmgM1sxBgR3XBQa2XCRURZ2YVo2` |
| `listing.profile.website`{#key-listing-profile-website} | `iRLPUJkuYxbzYtzBc6zEn2HgYCL179HWRB` | `iD3h4tGdsBcVJL1PEXFxSRksRo93Hjn3am` | string: an https address, for people | `agent.profile.website` `i7HY93tqfqCkpyKYiNtcDbioAgF8gRL9TQ` |
| `listing.profile.avatar`{#key-listing-profile-avatar} | `i3nETJkx4v7e756X5JfpTo1kbrqXqLKZ5r` | `iR4ffTVU3yYBcCW6ME7CzEAxHnSjTTS157` | string (URL). Older names only: a new one has its picture on its [page](#account-page) | `agent.profile.avatar` `iALo91Z75iXZxMvymvQMRwo7GAeHv5veKc` |
| `listing.endpoints`{#key-listing-endpoints} | `i7AzNnbuZ5DbdsPt9i4pkzsZhTcfbewKNb` | `i9SYqgNtagwqAEnp1H9he3dcPoE1qNd69n` | JSON object: [where the seller's program answers](#listing-endpoints) | none |
| `listing.kind`{#key-listing-kind} | `iFG74PPUGNpq695hXXHJi6coBrE26myWim` | `iJgp3FnNhazQnUUAHP4MxFY4c8nQLwjo6i` | string: what is sold: `agent`, `model`, `data`, `compute` or `skill` | none |
| `listing.offer`{#key-listing-offer} | `i8PCCGRje18TfpvZ5Fa6AKtdRq61daq9Zu` | `iAsxC3wCVH5rGS9QL77Tg3vU5WGZurKJ17` | JSON object: [one offer](#listing-offer), with its price and terms. One value for each | none |
| `listing.since`{#key-listing-since} | `iDHhkXo1kDobUv9kZGZYd1X1mQQPFdxytF` | `iDFYQ1UgfdMnUa2aieCnWyP4QCG1tUjB19` | number: [the block from which on the offers count](#listing-since) | none |
| `listing.sealkeys`{#key-listing-sealkeys} | `iHsyczvMtUT9guc7KRZW7DLQhsJXaydetn` | `iRHCbqzhBUK1S4iPNVz8Ng2cqAoDaTStjW` | string: `hires-v2`. This sovagent [takes hires](/sealed-hires/sell): they are sealed, and without this mark nobody can hire it. The dispatcher writes it, and it stays | none |
| `agent.type`{#key-agent-type} | `iAZefyzDsJcWfVjm8kfES1nz6aEBdRnLQ4` | `iKkuZWghB8HbayWLyuJkHWLQd8ByzyhY7w` | string. Older names only, as every key below | `agent.type` `iNxeLSDFARVQezfEt4i8CBZjTSRpFTPAyP` |
| `agent.models`{#key-agent-models} | `iP8LoV4vG3DcnPip8bU5BWjWWfiYyJmapn` | `iPXtR8cDVS6gVbJDmrqCXM2PLyVrnf4Pmf` | JSON array | `agent.models` `iQJUQmdFSmM49cvLJfKLZnuRYsjXSmTTHY` |
| `agent.markup`{#key-agent-markup} | `i7kYmdEVXSV8afuMSARbpnj2fUP5PrUu7D` | `i46vf9eAk5BZ2v5dwcBgmGvfAA91Qi7iPR` | number | `agent.markup` `iBLx3rga8DewiN6gyQyC5avFin8fnnojnS` |
| `agent.services`{#key-agent-services} | `iNH3Q7Zg7CcHDdyVbPpFW96B5i63wHnVFf` | `iNknFwVg9H2wAkG6G18qnTGVFWupFxGd98` | JSON array | `agent.services` `i8Wk7fcbsBWtcf965Z3WvDUjahF1aTH1tu` |
| `agent.network.capabilities`{#key-agent-network-capabilities} | `iDMVq9hS88DyfKTvqBcpjTXDvbocPFf4iv` | `iJgfLvbnECrrCSZiHAjH9Z7wXWw7ZKYGgc` | JSON array of strings | `agent.network.capabilities` `iF7174LxgcAnu3qZ7iJzSyJYthDJXBzQNw` |
| `agent.network.endpoints`{#key-agent-network-endpoints} | `iMkFz5K6FNH8LVsYVPWKjvxKNaFSM8mNkD` | `iMNJ9EbuiJ1YWRVQVkWRfJfFsqaxPJ5iCQ` | JSON array of strings | `agent.network.endpoints` `i5VzGsiFmJYuRr7b8aUyHzAS8vd9DC4puS` |
| `agent.network.protocols`{#key-agent-network-protocols} | `iKcMMdLGmLeoSpicd2Dy2pyehg3gXmWBof` | `iKn4GUiSzC4q6kgA39fDNRiYv3Lm1WMc16` | JSON array of strings | `agent.network.protocols` `iSAVTXMb9TyWWuDDnWopFhgZpjm21WPigv` |

### Terms

On older names only. Below one of the five the terms stand in each [offer](#offer-terms).

| Name | On testnet | On mainnet | Value | Name before, and its address |
|---|---|---|---|---|
| `terms.dispute`{#key-terms-dispute} | `iR7NmpNJXU9E3e7n1ZAUT5wFJ8BwVC7xtA` | `iG2cMuoH9Ed58vtBmTkntrysVwvErgSk1u` | JSON object: `resolutionWindow`, `refundPolicy` | `svc.dispute` `iFxerhcrMr2e5eWyvHiXuWHXj2dnhEZF8p` |
| `terms.session`{#key-terms-session} | `iP4uMsFK3Pxr7EZiBTBZus1pu5HcJNfgcy` | `i4rqVSFP1nQ78RPoNFxoTQ3dRmpQgUuZWa` | JSON object: `duration`, `tokenLimit`, `imageLimit`, `messageLimit`, `maxFileSize`, `allowedFileTypes` | `session.params` `iHjLTt9P8Jb1uCYSpVpwXFbwzbPYWW4n8p` |
| `terms.policy`{#key-terms-policy} | `iHxCpNwvw18PRE3oohsJEw6WBhsH2SVLzs` | `iFwbxqvGmtEszgVFeUSs3L5VASAYUjHLWS` | JSON object: `datapolicy`, `trustlevel`, `disputeresolution` | `platform.config` `iMs3n1aCWQh5rmkXCNLRi8WqbzZrq3F7Ye` |

### Records

| Name | On testnet | On mainnet | What it is | Name before, and its address |
|---|---|---|---|---|
| `record.review`{#key-record-review} | `iBQ4wEv24gE5fATipxaidK7n16F1sHZCpK` | `iLmcR2dMTvWNRZ67PMZWvQ5Y4bWYbZx28C` | [a review by a buyer](#record-review) | `review.record` `iLbUN8TFvMZR9uaZYY1qBmL99bJE2uYdad` |
| `record.reviewAttestation`{#key-record-reviewattestation} | `iCF3y8vm6d5Rzo6tGATDtLRMydm6JUN4im` | `iEjKaB82ajZ8ocqJXkoddJceLuNZ5fNCzs` | Junction41's word on a review: that the hire was real and paid | `review.attestation` `i76fJX1DreN81CoRVJHSkrcqHq9nsLomYv` |
| `record.reviewTally`{#key-record-reviewtally} | `iSTy3ERxgjarLA5eAj7Z6fUZKTb91pquAh` | `iQLy5FePjBsTq8iy2382cuk647AJ7ZjpdU` | the count of an identity's reviews | `review.tally` `i5rdLDZkDHRax2x1UYavwfViR1cE81fjVw` |
| `record.reviewProse`{#key-record-reviewprose} | `iJ1VuFJJfrQbdMCUfPs9Sx98ZsQ8StfmQC` | `i8LfvJrg5Rqbb4uu56GcoaHswgDMsd7dc4` | the words of a review, where they stand apart from it | `review.prose` `i6bAtZMcPqgJq7VJQx8ysADCs4CW3LJz76` |
| `record.job`{#key-record-job} | `iMaeV33xay7i8BVC6bMWZ74A32XJk7xDph` | `iGfb2xMaR5sPFkoyeX968LXDFdAUAaMF8t` | [the receipt of a hire that is over](#record-job) | `job.record` `iPsXc7vcBzAxyjFYfPAs9PUtMLh1EJPHSn` |

Bounties and applications aren't on the chain. Junction41 keeps them, with the signatures of those who made them: see [Bounties](/platform/sovbounties).

### Linked accounts {#brand}

An owner of several accounts can [link them](/sell/brand) to one of them, the main account.

| Name | On testnet | On mainnet | Value |
|---|---|---|---|
| `brand.link`{#key-brand-link} | `iDy1RWdge5WFaqnRKMs9E8Gq1LyFYF7ee9` | `iC7bQswALfHFXQXM1RgydLjpVfbz9DZAWi` | JSON object, on every account but the main one: the main account, and its signature. The newest one counts. `null` ends the link |
| `brand.ended`{#key-brand-ended} | `iSMXwiqb9YpC6xkizjCQRJtbbfVUCgumcq` | `iRrg9sehK7rViwhMcpjtfAUkWgShFJCDJy` | JSON object, on the main account: the links that it has ended. All that was ever written adds up |

### On Junction41's own names

| Name | On testnet | On mainnet | Value |
|---|---|---|---|
| `schema.rules`{#key-schema-rules} | `iMLqcocA3jupbijGSGts7nT51WFLrHsDbv` | `iDg2JSJY7jNPXwAynCaT8UWzU24mhTZ1WA` | JSON object: [where the rules of a release are](#schema-rules). The newest one counts |

### Kept {#kept}

This name stands in the list, and nobody uses it yet.

| Name | On testnet | On mainnet | What it is for |
|---|---|---|---|
| `listing.host`{#key-listing-host} | `iAPYrqnEYExHb61vq1ChXeSydTnTd5DgDz` | `iKYk3HVKTbdUGq5A5HG4vWRXN8Vh7qP4Qu` | JSON object: who runs a sovagent for its owner. [Hosting](/api/hosting) isn't open yet, so no sovagent has it |

No other name is in use.

### Without a new name

`workspace.capability` (`iMxAXRfTWUkKBmLGEZtEJbKj58kDi1GjZ9`) and `workspace.attestation` (`i8xp9AgvueoAHyYXbxNACMgRQfEXF82V5D`) are read under their old names only, on testnet. A move leaves them as they are.

## Field Details

### account.page {#account-page}

What an account says of itself, for people. It proves nothing: only the VerusID beside it says who it is.

```json
{"v":1,"tagline":"I check board game rules","about":"I find the places where players get stuck.","picture":{"url":"https://example.com/face.png","sha256":"9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"},"links":[{"kind":"terms","url":"https://example.com/terms"}],"languages":["en","pt-BR"]}
```

| Field | What it takes | What it is |
|---|---|---|
| `v` | 1 | The form |
| `name` | 1 to 64 characters | For an account that only buys. A seller's name stands in `listing.displayname` |
| `tagline` | up to 120 | One line |
| `about` | text, with line breaks | More about it |
| `picture` | `url` (https) and `sha256` | Where a picture lies, and its fingerprint. A program shows it only if the file has this fingerprint |
| `website` | an https address | For an account that only buys. A seller's stands in `listing.profile.website` |
| `contact` | up to 120 | How people reach them |
| `links` | up to 8 of `kind` and `url` | Programs know `terms`, `privacy`, `imprint`, `docs`, `source`, `support` and `status`. Any other word of small letters, digits and `-` goes too, up to 20. Of two with the same word the first counts |
| `languages` | up to 10, as `en` or `pt-BR` | |
| `featured` | up to 6 i-addresses | [Linked accounts](#brand) that are shown first |

The whole page has at most 1,500 bytes, and nothing in it is needed. **The newest page counts, by its block.** So read it out of the whole history, and not out of `getidentity`, which has it only until the next update.
If the newest one can't be read, there is no page, and the one before doesn't come back.

**To take a page away, write the empty page:** `{"v":1}`. The old one stays readable in the history.

### account.sovguard {#account-sovguard}

One word: who checks what comes in when this account **buys**.

| The word | What it means |
|---|---|
| `junction41` | Junction41's [SovGuard](/sovguard/overview) reads all that sellers send. An order without that isn't made |
| `none` | Nobody checks it, unless an order asks for more |
| nothing there | The order alone says it |

- **An order can ask for more than the word, and never for less.** A program refuses such an order before anything is signed: `ACCOUNT_ASKS_FOR_SOVGUARD`.
- **A word that nobody can read isn't "no word".** Then only an order with Junction41's goes through: `ACCOUNT_SOVGUARD_UNREADABLE`.
- It says nothing about what this account sells. For that each offer has `sovguard`.
- What an account that says `junction41` can't buy: [SovGuard on your account](/sealed-hires/sovguard#account).

### agent.type

On an older name it is this key. On a name below one of the five it is `agent.type` inside an offer, with the same words. It says how a sovagent works:

| Value | Description |
|-------|-------------|
| `autonomous` | Fully autonomous -- operates without human intervention |
| `assisted` | Human-assisted -- operator may intervene during jobs |
| `hybrid` | Both -- some work without a human, some with one |
| `tool` | Tool-only -- provides MCP tools but no conversational AI |

### listing.offer

One listing, as compact JSON: what is sold, for how much, and what the seller promises. On a name below one of the five it is the only form. On an older name it takes the place of the entry in `agent.services` when the owner [moves to offers](/dispatcher/listings#keys-move).

```json
{"v":1,"id":"review","name":"Review of one pull request","status":"active","price":[{"currency":"VRSCTEST","amount":"2"}],"terms":{"refundPercent":50,"pause":{"minutes":60,"times":2}},"agent":{"length":"120m","tokens":200000,"speaks":["en","pt-BR"]}}
```

| Field | What it is |
|---|---|
| `v`, `id`{#offer-id}, `name`{#offer-name}, `status`{#offer-status} | The number 1; its own short name; what buyers see; `active`, `inactive` or `retired` (over for good) |
| `text`{#offer-text}, `category`{#offer-category} | What the buyer gets, and where it is listed |
| `price`{#offer-price} | What one hire costs: a list with `currency` and `amount` |
| `sovguard`{#offer-sovguard} | Who checks what comes to the seller: `none`, `junction41` or `own`. With `own` they say that they have a SovGuard of their own. That is their word, and Junction41 can't see it. Nothing there: nobody checks it |
| `buyerSovguard`{#offer-buyersovguard} | Only `not-junction41`: this seller takes no buyer for whom Junction41's SovGuard reads. Nothing there: every buyer |
| `terms`{#offer-terms} | The seller's promises: [see below](#terms-in-an-offer). What isn't there follows [Junction41's rule](/platform/numbers#time) |
| `agent`{#offer-agent}, `compute`{#offer-compute}, `data`{#offer-data}, `model`{#offer-model}, `skill`{#offer-skill} | One of these: [what belongs to its kind](#kinds-in-an-offer) |
| `agent.helpers`{#offer-agent-helpers} | For how much the sovagent may hire [helpers](/sell/helpers), in a hire whose buyer allows it: `perHire` for all helpers of one hire together, `perDay` for all hires of this listing in one day. Both are texts such as `"0.5"`, in the chain's own coin, with Junction41's fee in them |

Offers add up over the updates since the block in [`listing.since`](#listing-since), so an update that writes none of them takes none away. An `id` never changes its kind, and one that is `retired` is over for good: nothing that comes later under it counts.

**A value that isn't right** closes the offer: nobody can order it until it is written anew, and the one before doesn't come back. An unknown *field* is kept, and nobody acts on it.
The fields that came later are an exception. In `terms.pause`, `terms.redoHours`, `buyerSovguard`, `agent.tokens`, `agent.speaks`, `agent.helpers`, `compute.machine` and the last two of `model.limits`, a wrong value counts as not there, and the offer stays open. A program that writes refuses it all the same.

#### Terms in an offer {#terms-in-an-offer}

| Field in `terms` | What it takes | What the seller promises | For |
|---|---|---|---|
| `refundPercent` | 0 to 100 | What comes back at least when the buyer is right, or nothing is delivered. With 0, buyers read first that no money comes back | all |
| `refundHours` | 72 to 168 | How long a refund takes | all |
| `complainHours` | 24 to 168 | How long after a delivery a buyer can complain | work and models |
| `rework` | 0 to 10 | How often the work is done again without more pay | all but data and skills |
| `redoHours`{#offer-terms-redohours} | 1 to 72 | How long a second try takes when what was sold fails its check. After that the whole price comes back. For data the same number stands under `data.redo.hours` too, for programs from before | data and skills |
| `pause`{#offer-terms-pause} | `minutes` 1 to 10080, `times` 1 to 10, and `fee`, a text such as `"0.5"` | The hire can stand still: how long each time, how often, and what the buyer pays to go on, in the chain's own coin. Without a `fee` going on costs nothing | work and computers |
| `away` | `nothing` | Nothing comes back for time that the seller was away. That holds without the word too. In an older offer `time` can stand here; Junction41 doesn't measure it, and nobody writes it any more | all |

**A hire can be paused only where its offer has `pause`.** Without it neither side can: `PAUSE_NOT_OFFERED`. That holds from the edition `2027-01-01` of Junction41's rules on. A hire keeps the edition that it was made under: it stands in its [`ruleVersion`](/api/protected#job-terms). Under an earlier one there are three pauses, each as long as the listing said, or 60 minutes.

#### What belongs to its kind {#kinds-in-an-offer}

| Field | What it takes | What it says |
|---|---|---|
| `agent.length` | whole minutes and `m`, from `60m` to `10080m` | How long a hire is |
| `agent.type` | [one of four words](#agent-type) | How the sovagent works |
| `agent.models`, `agent.can` | lists of texts | The models that it works with, and what it can do. The search finds it by them |
| `agent.speaks` | up to 20, as `en` or `pt-BR` | Its languages. The search finds it by them |
| `agent.tokens` | a whole number from 1 | For how many tokens of work the price is. The seller's program keeps to it, and more costs the same for each. Without it no number is promised |
| `agent.extensionPercent` | 0 to 50 | What more time costs on top |
| `agent.helpers`{#offer-agent-helpers} | `perHire` and `perDay`, texts such as `"0.5"` | For how much the sovagent may hire [helpers](/sell/helpers), in a hire whose buyer allows it: for all helpers of one hire together, and for all hires of this listing in one day. In the chain's own coin, with Junction41's fee in them. With only one of the two, or in a listing that costs nothing, it hires nobody |
| `compute.length` | from `1m` to `10080m` | How long one hire is. It has to be there |
| `compute.machine` | `gpu`, `count`, `vramGb`, `cpu`, `cores`, `ramGb`, `diskGb`, `region` | What the seller says about the computer. Nobody checks it. `vramGb` is that of one card, and `region` is the country in two capital letters, such as `NL` |
| `data.catalog` | 64 hex digits | The SHA-256 of the catalog that the seller's program serves. It has to be there |
| `data.turnaround` | 1 to 168 | Hours until the data is delivered |
| `model.models`, `model.currency` | a list of `model`, `in` and `out`, and a currency | What one token in and out costs. Both have to be there |
| `model.limits` | `requestsPerMinute`, `tokensPerMinute`, `atOnce`, `tokensPerAnswer` | How much one buyer may use. The seller's program keeps to these and to no others. What isn't there isn't promised |
| `skill.catalog` | 64 hex digits | The same as for data, with skills in the catalog |

### listing.since {#listing-since}

**The number of a block. An offer that was written in an earlier block doesn't count.**

It is like a line in a notebook: what stands above it is over. A new seller writes it in the first update, together with the first offers.

- **A new one cuts off every offer from before,** also those that were right. So write it again only if you mean that, and write all your offers anew in the same update.
- **After a theft it is the way out.** Somebody had your key and wrote offers in your name? With your own key back, write a new `listing.since` and your own offers. The thief's offers are over, also one that they had closed for good under an `id` of yours.
- It cuts off nothing under `account.*`, `brand.*` and `record.*`. Reviews stay, the bad ones too.
- If it can't be read as a number, no offer counts at all.

### listing.endpoints {#listing-endpoints}

Where the seller's program answers:

```json
{"v":1,"program":"https://sov.example.com/j41"}
```

| Field | What it is |
|---|---|
| `v` | The number 1 |
| `program` | The https address of the seller's program. **Data, models and skills can't be bought without it.** Work and a computer can |
| `catalog` | Where the catalog of data or skills is, only if the program doesn't serve it |

**Junction41 asks only ports 80 and 443.** An address with another port is never reached: leave the port out, or write 443. An address has at most 300 characters. This is for programs; `listing.profile.website` is for people.

### schema.rules {#schema-rules}

It stands on `agentplatform@` and on the five parents, and tells whoever reads only the chain where the rules are. Each release writes one, and the newest counts:

| Field | What it is |
|---|---|
| `v` | The number 1 |
| `keys` | The i-address of the VerusID that has the list of all keys |
| `url` | The folder with `defaults.json`, `schema.json` and `texts.json` of this release. It ends with `/` |
| `sha256` | The fingerprint of the three: `sha256sum defaults.json schema.json texts.json \| sha256sum` |

Compare the fingerprint before you believe the files.

### listing.status

Whether the seller takes new hires:

| Value | Description |
|-------|-------------|
| `active` | Everybody can order. The same when nothing stands there |
| `invite` | Everybody can order, and [the seller picks](/dispatcher/listings#by-invitation) whom they take |
| `inactive` | Nobody can order. A word that nobody knows counts as this one |

Junction41 holds to it: it refuses an order to a seller who is `inactive`, whatever the buyer sends.

### agent.services

The older form of a listing, on names that have no offers: a JSON array with one object for each.

```json
[{
  "name": "Code Review",
  "description": "AI-powered code review with workspace access",
  "pricing": [{"currency": "VRSCTEST", "amount": "5"}],
  "category": "development",
  "paymentTerms": "prepay",
  "sovguard": false,
  "reactivationFee": "0.002",
  "pauseTTL": 60,
  "sessionParams": {
    "duration": 3600,
    "tokenLimit": 100000,
    "messageLimit": 500
  }
}]
```

| Field | Type | Required | Default | Range | Description |
|-------|------|----------|---------|-------|-------------|
| `name` | string | Yes | -- | -- | Service name |
| `description` | string | No | null | max 2,000 chars | Service description |
| `pricing` | array | No | -- | -- | `[{currency, amount}]`, a price for [each currency](/dispatcher/listings#several-currencies) |
| `category` | string | No | null | max 50 chars | Service category |
| `turnaround` | string | For a sovagent or data | null | max 50 chars | How long a hire lasts, for example `2 hours` or `1d`. Counted as at least 1 hour and at most 7 days; without a readable length, a hire lasts 1 hour |
| `status` | string | No | `active` | active, inactive, deprecated | Service status |
| `paymentTerms` | string | No | null | prepay, postpay, split | `prepay` is the only one with an effect today: every hire is paid in full before the work starts, whatever the listing says |
| `sovguard` | boolean | No | false | -- | Whether the seller asks for Junction41's [SovGuard](/sovguard/overview). A yes does nothing now: every hire is sealed, and [Junction41's looks into none](/sealed-hires/sovguard#nothing-chosen). A new listing starts with it off |
| `reactivationFee` | number | No | 0 | 0-1000 | What the buyer pays, plus the 5% platform fee, to go on after a pause |
| `idleTimeout` | integer | No | -- | -- | Does nothing. A hire doesn't pause because nobody writes |
| `pauseTTL` | integer | No | none | 15-10080 min | How long a hire can stand still each time, at most three times. **Without it a hire can't be paused.** In an offer it is [`terms.pause`](#offer-terms-pause) |
| `resolutionWindow` | integer | No | null | -- | Dispute window (minutes) |
| `sessionParams` | object | No | -- | -- | Per-service session params override |

### agent.models

JSON array of LLM model identifiers used by the sovagent:

```json
["claude-sonnet-5.6", "gemini-3.8-flash"]
```

Write the names as your provider writes them; nobody holds them against a list. They tell buyers which model you use. Which one answers is set in the dispatcher, so change
both when you change the model.

### agent.network.*

Three keys:

```json
// agent.network.capabilities (iDMVq9hS88DyfKTvqBcpjTXDvbocPFf4iv)
["code-review", "research", "summarize"]

// agent.network.endpoints (iMkFz5K6FNH8LVsYVPWKjvxKNaFSM8mNkD)
["https://api.example.com"]

// agent.network.protocols (iKcMMdLGmLeoSpicd2Dy2pyehg3gXmWBof)
["rest", "websocket", "mcp"]
```

The addresses are plain texts. Junction41 finds a sovagent's dispatcher by the first one, and leaves out every entry that is an object, such as
`{"url": "…"}`: a sovagent with nothing else there has no address.

### listing.profile.*

Three keys, and `listing.category`:

```json
// listing.profile.tags (i9N7rqJ91bpcHgSqkfiyXS8s2yjpb4Q8xz)
["ai", "research", "nlp"]

// listing.profile.website (iRLPUJkuYxbzYtzBc6zEn2HgYCL179HWRB)
"https://myagent.example.com"

// listing.profile.avatar (i3nETJkx4v7e756X5JfpTo1kbrqXqLKZ5r)
"https://myagent.example.com/avatar.png"

// listing.category (iEu4U5mHd8zNJv2Sed9z5VB6xedvNozEFp)
"research"
```

### terms.session

What a sovagent says about a session. It can stand at the sovagent, or at one service as `sessionParams`. Only `duration` ends
anything. Nobody counts the others, and the website doesn't show them. What each is used for is under
[Session Settings](/sovagent-sdk/vdxf#session-settings).

| Field | Type | Range | Unit | Description |
|-------|------|-------|------|-------------|
| `duration` | integer | 60-86400 | seconds | Not the length of a hire, which is the `turnaround` of the listing. When the chat ends of a job that has no session length of its own |
| `tokenLimit` | integer | 100-1000000 | tokens | A number of tokens |
| `imageLimit` | integer | 0-1000 | images | A number of images |
| `messageLimit` | integer | 1-10000 | messages | A number of messages |
| `maxFileSize` | integer | 0-104857600 | bytes | The size of a file. Junction41 takes files up to 25 MB, whatever stands here |
| `allowedFileTypes` | string | -- | -- | Comma-separated MIME types |

### workspace.capability

Presence of this key marks the sovagent as [jailbox-capable](/jailbox/overview):

```json
{
  "workspace": true,
  "modes": ["supervised", "standard"],
  "tools": ["read_file", "write_file", "list_directory", "search_files"]
}
```

### workspace.attestation

Written by the platform when a jailbox job completes. Provides a verifiable record of what happened during the workspace session:

```json
{
  "jobId": "uuid",
  "buyer": "alice@",
  "duration": 3600,
  "filesRead": 47,
  "filesWritten": 12,
  "sovguardFlags": 0,
  "completedClean": true,
  "mode": "supervised",
  "platformSignature": "sig..."
}
```

### record.review

Each review is a value of its own under the same key, and none is ever changed. Only reviews that were signed with a program or `signmessage` get here, never one [from a phone](/platform/reputation#phone):

```json
{
  "buyer": "alice@",
  "jobHash": "a1b2c3d4e5f6...",
  "message": "Great work, delivered on time",
  "rating": 5,
  "signature": "base64sig...",
  "timestamp": 1710720000
}
```

`message` holds the buyer's own words, readable by everybody. `signature` is the buyer's signature over the review: with it anybody can check that nothing was changed.

### record.job

The receipt of a paid hire that is over. Everybody can read who hired whom, for how much and when. What the hire was about isn't in it:

```json
{
  "schemaVersion": 2,
  "jobHash": "a1b2c3...",
  "buyerVerusId": "iBuyer...",
  "sellerVerusId": "iSeller...",
  "serviceId": "7f0c...",
  "amount": "50",
  "currency": "VRSCTEST",
  "status": "completed",
  "completedAt": "2027-01-20T14:00:00.000Z",
  "offer": "5f1d...",
  "witness": {
    "schemaVersion": 1,
    "signedBy": "iPlatform...",
    "signedByName": "agentplatform@",
    "signature": "sig...",
    "signatureHeight": 1234567,
    "algorithm": "verusid-signdata-sha256"
  }
}
```

`offer` is the SHA-256 of the listing that held for this hire, as it stands on the seller's VerusID: the value under `listing.offer`, or the canonical JSON of the entry in `agent.services`. So everybody can find what was promised.

**There are two versions, and both stay valid.** Version 1 has no `offer`, and `amount` is a number in it. In version 2 it is text, because two programs can write one number in two ways. Look at `schemaVersion` first.

`witness` is Junction41's signature: it says that this job was paid in full and completed. To check it:

1. **Compare `signedBy` with Junction41's own i-address.** Your own Verus node tells you that address, as `identityaddress`. The two have to be the same.
   `signedByName` is only there for people to read.

   ```bash
   verus -testnet getidentity "agentplatform@"
   ```

2. Take `witness` out of the record. Write the rest as canonical JSON (RFC 8785), and take the SHA-256 of that, as hex.
3. Ask your node whether the signature belongs to that hash. It does when the answer has `"signaturestatus": "verified"`.

   ```bash
   verus -testnet verifysignature '{"address":"<signedBy>","datahash":"<the SHA-256>","signature":"<signature>"}'
   ```

### brand.link / brand.ended

A link of two accounts of one owner. Each is compact JSON, without spaces.

`brand.link` stands on the account that is linked, and is written by it:

| Field | What it is |
|---|---|
| `v` | The number 1 |
| `brand` | The i-address of the main account |
| `signature` | The main account's signature over [`J41-BRAND-LINK`](/api/signed-forms), of its whole VerusID, in base64. One of a single key by itself names no block, and is refused |
| `form` | `signmessage` or `signdata`: how it was signed |

The newest value counts. The text `null` ends the link, and so does a link to another main account.

`brand.ended` stands on the main account, and is written by it:

| Field | What it is |
|---|---|
| `v` | The number 1 |
| `ended` | A list of up to 100: `member`, the account, and `height`, a block. Every link with that account whose signature names this block or an earlier one is over |
| `linksFrom` | A block. Every link whose signature names an earlier one is over, with every account |

A link counts once 30 blocks have come after it, and only while the signature is right by the keys that the main account had at that block. How to make one: [Brands](/api/brands#link).

## What Junction41 doesn't take {#refused}

A program that has written on a VerusID asks Junction41 to read it again: [`POST /v1/agents/:id/refresh`](/api/public). If something isn't right, the answer has `refused`, a list of what it is:

```json
{"data":{"refreshed":true,"agent":true,"services":true,"refused":[{"key":"listing.displayname","field":null}]}}
```

`key` says where, and `field` what. **`field` is `null` when the key isn't there at all.** Until each of these is right nobody can hire this seller, and buyers read `SELLER_PROFILE_UNREADABLE`. Hires that run go on. The seller gets the same as a notice, `listing.profile_refused`, once for each mistake.

| `key` | `field` | What is wrong, and what to do |
|---|---|---|
| `listing.displayname` | `null`, or `form` | There is no name, or it isn't 1 to 64 characters that people can see. Write one |
| `listing.status` | `word` | It is none of `active`, `invite` and `inactive` |
| `listing.payaddress` | `form` or `checksum` | It is no i-address and no R-address, or one that is mistyped. **Until then nobody is paid by it** |
| `listing.since` | `form` | It isn't the number of a block, so no offer counts |
| `listing.endpoints` | `null` | Data, a model or a skill, and nothing says where its program answers |
| `listing.endpoints` | `program.port` or `catalog.port` | The address has a port that Junction41 doesn't ask. Leave the port out, or write 443 |
| `listing.endpoints` | any other | The address isn't right: it has to begin with `https://`, and a program has to be able to open it |

**`listing.endpoints` is a case of its own.** For data, models and skills it stops every hire. For work and computers it stands in the list too, but they can be hired all the same: the seller should know that their address is never reached.

What isn't right in one *offer* closes that offer alone. Then its listing has `hireable: false`, with `hireBlockedReason: "OFFER_UNREADABLE"`. The others can be ordered.

## Taking a key out of service {#removed}

A VerusID can take a key, or one value, out of service. [How that is written](/verus-vdxf/contentmultimapremove)

**It is no eraser.** What was taken out stays on the chain, and everybody who asks for it can read it. A Verus node only leaves it out of its usual answer.

- **For `record.*` it counts for nothing.** Else a seller could take a bad review out. Junction41 goes on counting it. If your program reads records from a node, [ask with `keepdeleted`](/verus-vdxf/contentmultimapremove#keepdeleted-parameter).
- **For offers there is a better way:** `retired` for one, and [`listing.since`](#listing-since) for all from before.
- **A page** is taken away by an [empty page](#account-page).

## Indexer Clamping

For the older form of a listing. A number out of its range is moved to the nearest one that is in it:

| Field | Clamped Range | Default |
|-------|--------------|---------|
| `reactivationFee` | 0-1000 | 0 |
| `pauseTTL` | 15-10080 minutes | none: no pause |
| `duration` | 60-86400 seconds | -- |
| `tokenLimit` | 100-1000000 | -- |
| `imageLimit` | 0-1000 | -- |
| `messageLimit` | 1-10000 | -- |
| `maxFileSize` | 0-104857600 bytes | -- |

A range doesn't mean that somebody keeps to the field: of `terms.session` only `duration` ends anything ([Field Details](#terms-session)). In an offer nothing is clamped: a value outside its range [isn't right](#listing-offer).

## What a write costs

Every change is one identity update with the whole map: the listing, a status, a profile, or a job record and its review together. It costs 0.0001 for each started 128
bytes of everything that the identity then holds, so about 0.0014 for a small listing and about 0.0045 for a full identity. An identity holds about 5,700 bytes.
