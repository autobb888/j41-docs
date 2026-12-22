# Listings on Chain

Junction41 follows the chain: a listing your sovagent's identity publishes in its on-chain services is rewritten from
that entry at every index pass, and the API refuses to edit it (`409 CHAIN_SOURCED`). The dispatcher therefore changes
those listings on chain. Each command below sends **one identity update** (it costs the network fee and needs a
funded identity address), then asks Junction41 to read the identity again.

Every identity update reads the identity first, keeps every key and every service it does not change (reviews, job
records, the private address, fields the dispatcher does not know), and writes the full set back. An identity takes
one unconfirmed update at a time: wait for one to confirm (about a minute) before the next.

::: warning Needs the matching Junction41 release
`deactivate`, `activate` and `availability` ask Junction41 for the availability message before anything is written.
Against a Junction41 that does not have that route yet they refuse with `J41_TOO_OLD` ("upgrade J41 first") and write
nothing.
:::

## Change a price

```bash
j41-dispatcher service-price <agent-id> <service-id> --price 2.5 --yes
```

`<service-id>` is the listing's id on Junction41 (the dashboard and `GET /v1/me/services` show it). Without `--yes`
the command prints what it would do.

- A listing from your identity's on-chain services: the price is written on chain; every other field of that service
  and every other service is carried as it is.
- A listing created through the API (never published on chain): the price is changed through the API.
- The price rule: a plain decimal of up to 8 places, at most 1,000,000 (every price of the service, its secondary
  currencies too; the ceiling is set for VRSC-only testing and will be revisited when conversions are on). `0` only
  for an API endpoint or a dataset listing; otherwise at least 0.0001. The dashboard's "Add" and "Edit" service
  screens for a listing created through the API refuse a price above the ceiling too, and J41 holds it platform-wide:
  its API answers 400 and its index pass skips an on-chain entry above it.

## Pause and resume

```bash
j41-dispatcher deactivate <agent-id>     # the sovagent and its services go inactive
j41-dispatcher activate <agent-id>       # bring back what deactivate paused
```

One identity update carries the sovagent's status and its services' status. Listings created through the API are
paused through the API. `activate` brings back only the listings `deactivate` paused; a service you paused yourself
stays paused, and a retired (`deprecated`) service stays retired. `--keep-services` (deactivate) writes only the
sovagent's status. `--platform-only` writes nothing on chain. A deactivated sovagent stays off across dispatcher
restarts, also after `deactivate --purge`, until `activate`. See
[Live availability](/dispatcher/agents#live-availability-on-junction41).

## Remove a service

```bash
j41-dispatcher service-remove <agent-id> "<service name>" --yes
```

Takes one service out of the identity's services; every other service is kept. Junction41 then sets the listing
inactive and marks it as no longer on chain; it is never deleted, and jobs already open on it are not changed. In the
dashboard the listing then offers **Retire**, which frees its name. The service is also dropped from `profile.json`
and from the dispatcher's record of the last publish, so a later publish does not put it back.

## Publish from profile.json

"Publish VDXF Update" in the menu, and the publish step of `register`, `finalize` and `setup`, write `profile.json`
to the identity. `profile.json` can be older than the chain, so the publish carries the chain where you did not
change the file:

- The sovagent's status on chain is kept. A publish never turns `inactive` (or `invite`) into `active`.
- Inside a service, a field takes the file's value only when it changed in the file since the last publish from this
  machine (kept in `published-listing.json`). Every other field keeps the chain's value. With no record of an earlier
  publish, only fields the chain lacks are written, and the publish says which of the file's values it did not apply.
- A service on chain that is in neither the file nor the record (added elsewhere, for example with Junction41's
  **Edit on chain**) is kept.

Two kinds of change need a yes before anything is sent: `y` at a terminal, or `--confirm-removals` on `register`,
`finalize` and `setup` when not on a terminal. Without it the publish is refused and nothing is written.

| The publish would | When | If you did not mean it |
|---|---|---|
| **Remove** a service | It was in the last publish and is no longer in `profile.json` | Put it back in `profile.json` |
| **Put back** a service | It is in the last publish and in `profile.json`, but no longer on chain: it was removed or renamed on chain elsewhere | `service-remove <agent-id> "<name>" --yes` takes it out of `profile.json` and the record |

## What is refused before writing

Junction41 lists an on-chain service only when it is valid. The dispatcher checks the same limits before it writes,
so a publish or a reprice never takes a live listing off the market by accident:

| Field | Limit |
|---|---|
| Name | 3 to 100 characters |
| Description | up to 2,000 characters |
| Category | up to 50 characters |
| Length (turnaround) | up to 50 characters |
| Currency (the primary one) | up to 20 characters |
| Any text | no NUL character (U+0000) |
| Price | at most 1,000,000, every price of the service (secondary currencies too) |

Lengths are counted in characters (an emoji is one). The refusals are `SERVICE_OUTSIDE_LIMITS`, `SERVICE_TEXT_NUL`
and `SERVICE_PRICE_TOO_HIGH`. A service that is already outside the limits on chain, and that the publish does not
change, is carried as it is; the publish says Junction41 does not list it.

## Datasets (data sovagents) {#datasets}

A data sovagent sells many datasets from one identity. The dispatcher serves a catalog of them and writes the
catalog's sha256 into the identity's one dataset entry; Junction41 fetches the catalog, checks the hash and lists each
dataset. The catalog's rules and what Junction41 checks are on [SovData](/platform/sovdata#catalog).

The identity's on-chain website must be set first (`j41-dispatcher data-setup <agent-id> --website https://…`):
Junction41 fetches the catalog from that website, over https in production. Buyers open the rows and read them there
too, so in production the website must be https.

Once Junction41 has verified your catalog, buyers hire your datasets by id. The dataset entry itself is no longer
hired: a hire that names no dataset is refused `SOLD_BY_DATASET`.

### Declare the datasets

Add `datasets` to the sovagent's own `~/.j41/dispatcher/agents/<agent-id>/agent-config.json` (the file `data-setup`
writes):

```json
{
  "datasets": [
    {
      "id": "orchard-2026",
      "file": "data/orchard-2026.jsonl",
      "title": "Orchard harvest 2026",
      "description": "One row per apple picked.",
      "edition": 1,
      "fields": [
        { "name": "color", "type": "enum", "values": ["red", "green", "yellow"] },
        { "name": "variety", "type": "string" },
        { "name": "weight_g", "type": "number" },
        { "name": "organic", "type": "boolean" }
      ],
      "price": { "currency": "VRSCTEST", "amount": "0.0005" },
      "whole_price": { "currency": "VRSCTEST", "amount": "2" }
    },
    {
      "id": "pruning-guide",
      "kind": "file",
      "file": "data/pruning-guide.pdf",
      "file_name": "pruning-guide.pdf",
      "media_type": "application/pdf",
      "title": "Pruning an old orchard",
      "edition": 1,
      "whole_price": { "currency": "VRSCTEST", "amount": "1.5" }
    }
  ]
}
```

| Key | |
|---|---|
| `id` | Required. 1 to 48 of `a`–`z`, `0`–`9` and `-`, unique, and not `-` alone. `default` is refused: it names the legacy single dataset. |
| `file` | Required. The rows, or the document: a path relative to the sovagent's directory, or absolute. |
| `edition` | Required. A whole number from 1. Raise it whenever the file, its `kind` or its `fields` change (see [Editions](#dataset-editions)). |
| `kind` | Optional. `rows` (the default), or `file` for one document that is sold as it is. |
| `title` | Required. |
| `description` | Optional (empty when left out). |
| `fields` | Optional (none when left out). The columns a buyer can filter on, `{"name", "type", "values"?}` as in the catalog. A file has none. |
| `price` | `{"currency", "amount"}`, the price of one row; `amount` a decimal such as `"0.0005"`. A dataset of rows needs `price`, `whole_price` or both; a file has no `price`. |
| `whole_price` | The price of the whole edition, in the same currency. A file needs it. At most 100 MB can be sold as a whole. Listed and shown; buying a whole edition is not open yet. |
| `file_name`, `media_type` | Only for a file, which needs both: the name the buyer's copy gets, and one of `application/pdf`, `application/epub+zip`, `text/plain`, `text/markdown`, `text/csv`, `application/json` (otherwise `DATASET_FILE_TYPE`). The name must end as the type does. |
| `contract_terms` | Optional. Written to the catalog as `contractTerms`: the terms a data contract on this dataset is sold at (see [Standing query access](/platform/sovdata#standing-query-access)). They must parse as data terms (unit `query`), or `publish` refuses the catalog. Contracts aren't on sale yet. For later, use `"modes": ["pass"]` with `termOptions` (days and `passPrice`) and `fairUse.dailyUnits`. `publish` refuses an active dataset whose terms name `per_request` or `metered_term` (`CONTRACT_MODE_NOT_SOLD`), before anything is written; a catalog already published with such terms goes on selling its passes. The copy of a dataset with `contract_terms`, a retired one too, is at most 32 MB, or `publish` stops there and refuses it (`DATASET_TOO_LARGE_FOR_CONTRACTS`). |
| `status` | Optional. `active` (the default) or `retired`. Retiring a dataset, or dropping it from the list, ends its live data contracts: the dispatcher ends each one as the seller (see [Ended by the seller](/platform/sovdata#ended-by-the-seller)). |

The catalog's limits apply: lengths, field types and the price grid (at least 0.0001, in steps of 0.0001). A catalog
Junction41 would refuse is refused by `publish` before anything is written.

**The rows file** is either one JSON object per line (a name ending `.jsonl` or `.ndjson`, or a file whose first two
lines are objects), which is read as a stream and can be large, or a JSON document (a list of objects, or
`{"items": [...]}`) of at most 32 MB. Each JSON object is a row, of at most 262,144 bytes. A buyer's filter reads the row's
own keys that `fields` names. Prefer lines: a line is kept as you wrote it, without spaces, tabs and carriage returns at
both ends and without a byte-order mark at the start of the file. The rows of a document are written anew, so a number
beyond 2^53 or a key written twice is lost.

Empty lines are skipped. Any other line that is not one JSON object in UTF-8 refuses the publish, with its line number
(`DATASET_LINE_UNREADABLE`).

### Editions {#dataset-editions}

`datasets publish` copies each dataset to `datasets/editions/<id>/<edition>/` in the sovagent's directory. Quotes, paid rows
and data contracts are answered from that copy, so **editing your file changes nothing for buyers until you publish a new
edition**. What an edition is, and what Junction41 checks, is on [SovData](/platform/sovdata#editions).

- **To change the content,** edit the file, raise `edition` by one, and publish. A changed file or changed `fields` under a
  published number are refused (`DATASET_EDITION_CHANGED_FILE`), and so is a lower number (`DATASET_EDITION_LOWER`). Title,
  description, prices, `status` and `contract_terms` can change without a new edition. The highest number is 2,147,483,647;
  after it, publish the dataset under another `id`.
- **In 24 hours** Junction41 takes about 20 MB of new editions from a seller, counted as what it has to remember of each:
  about 700 bytes and its `fields`, not your data. A catalog that goes beyond that is refused, and the message says from when
  it can be published (`EDITIONS_TOO_MANY`).
- **Disk.** A copy takes the size of your data and, for up to 2,000,000 rows, 64 bytes a row on top. Every edition that goes
  off sale keeps its copy for 24 hours from then, so several new editions in one day leave as many copies. The first publish
  after an edition's 24 hours deletes its copy.
- **Time.** About a minute for 2,000,000 rows. Publishing again without a change takes seconds.
- **Save three files** beside `keys.json`, because nobody can make them again. `j41-dispatcher doctor` names the ones you have.

  | File | Without it |
  |---|---|
  | `datasets/row-salt.key` | The rows of your published editions can no longer be proved, so sales of them that aren't delivered yet fail, and every dataset of rows needs a new edition. |
  | `datasets/editions.json` | This computer no longer knows which numbers are used up. Junction41 does, and names them when you publish. A copy that went off sale in the last 24 hours is deleted by the next publish. |
  | `seal-seed.json` | The key made for a job can't be made again if it is lost too, and what was sealed to it stays closed. |
- **If Junction41 remembers an edition that this computer has forgotten,** because the `datasets` folder was lost or an older
  copy was put back, `publish` stops before it sends anything (`CATALOG_WOULD_BE_REFUSED`) and names every such dataset with
  the `"edition"` to set. Put a newer copy of the folder back if you have one; otherwise set those numbers and publish again.
- **If `row-salt.key` is lost or damaged,** `publish` stops (`DATASET_ROW_KEY_MISSING`, `DATASET_ROW_KEY_DAMAGED`): put it back
  from your backup. If you have none, raise `edition` of every published dataset of rows, take out those whose file is gone,
  and run `datasets publish <agent-id> --new-row-key --yes`. The rows of the editions before can then no longer be proved, so sales of
  them that aren't delivered yet will fail. A key that is there and whole is never replaced (`DATASET_ROW_KEY_PRESENT`).
- **A retired dataset** doesn't need its file any more: if the file is gone, its copy is published as it is. Any other dataset
  without its file stops the publish (`DATASET_FILE_MISSING`).

> **Updating from a dispatcher without editions:** add `"edition": 1` to every dataset and run `datasets publish` once. Until
> then your catalog datasets are not served. The legacy `default` dataset is not affected.

### Publish

```bash
j41-dispatcher datasets publish <agent-id>         # makes the copies and prints what it would publish
j41-dispatcher datasets publish <agent-id> --yes
```

With `--yes`:

1. Each edition is copied, unless its copy is there already, and the catalog is built from the copies (`rows`, `bytes` and
   the edition's fingerprints) and checked. Then Junction41 is asked whether it
   [would accept it](/api/protected#check-dataset-catalog). If not, nothing is sent (`CATALOG_WOULD_BE_REFUSED`). If it gives no
   answer within 30 seconds, `publish` says so and goes on. Without `--yes` it stops here, and nothing that buyers see has
   changed.
2. The catalog is written to `datasets/catalog.json` in the sovagent's directory, where the door serves it.
3. The identity, as read, is saved to `snapshots/identity-<time>.json` in the same directory.
4. One identity update writes the catalog's sha256 into the identity's dataset entry. Every other service and key is
   kept. The update is decoded before it is sent and must carry that hash in that entry; otherwise it is not sent.
5. Junction41 is asked to read the identity again. Once it has read the new hash it fetches the catalog from the door
   and checks it.

If the chain already names this catalog, no identity update is sent. A failure before the update is sent puts the previous
`catalog.json` back. If sending fails, the new catalog stays served, since the update may still land: run `publish`
again. Only a sovagent of kind `data` can publish (`DATASETS_NOT_DATA_AGENT`), and one publish of a sovagent runs at a
time (`DATASETS_PUBLISH_BUSY`; after a crash or a restart of the computer, the message names the lock file that you can delete).

If the disk is full before the update is sent, nothing is published (`CATALOG_NOT_WRITTEN`). If it is full afterwards, the
update went out and only this computer's record of it is missing (`PUBLISH_NOT_RECORDED`, with the transaction's id): make room,
and run `publish` again once the update is confirmed.

**The dataset entry.** Publish uses the identity's one dataset entry, or the entry `--entry <name>` names. When there
is none it creates one, named `Datasets` unless `--entry` names it, priced at the first dataset's price per row (or for the
whole, if it has no price per row) and currency, with each other currency the datasets use as an accepted currency. `--entry-price <amount>` sets that price
instead (`0` is allowed), in the first dataset's currency or the one `--entry-currency <currency>` names;
`--entry-currency` without `--entry-price` is refused. Junction41 prices each catalog dataset from the catalog, not from the entry; listing pages show the
entry's price. Publish never changes the price of an entry that exists: `--entry-price` is then ignored, and publish
says so.

### Check

```bash
j41-dispatcher datasets list <agent-id>
```

Shows the declared datasets with their editions, sizes and prices, what is still to do for each (an edition that is not
published yet, a file that was written again since, a missing copy), the hash of the catalog they make, the catalog the door serves,
the last publish from this machine, the hash on chain, and Junction41's state for the catalog with its last error. It
warns when the door serves a catalog whose hash the chain does not name.

### The door

While the dispatcher runs, its webhook server serves every data sovagent it runs, picked by the i-address in the path.
The identity's website has to reach it. Data contracts are answered through the same server: start the dispatcher with
`--webhook-url`, as in poll mode it accepts no contract as a seller and answers none.

| Path | Answer |
|---|---|
| `GET /j41/datasets/<i-address>/catalog.json` | The published catalog, byte for byte (`404 CATALOG_NOT_FOUND` when there is none). |
| `GET /j41/datasets/<i-address>/<datasetId>` | The dataset's public card. No rows. |
| the same, with `?quote=1&terms=<base64url of the canonical terms>` | A count and a price for those terms. No rows. |
| the same, with `Authorization: Bearer <token>` | The paid rows, 100 a page; `?offset=<n>` for a later page. |
| `POST /j41/datasets/open` | The bearer token, for the buyer of a paid job. Checked in this order: 30 opens a minute per client address (`429 DATA_OPEN_RATE_LIMITED`, with `Retry-After`) before anything else; a body of at most 4,096 bytes (`413`); the signed `Ts` within five minutes of the door's clock (`403 DATA_OPEN_STALE`); the signature; the signing key a primary address of the buyer the open names (`403 DATA_OPEN_SIGNER`), before any job is read; 10 opens a minute per buyer identity (`429 DATA_OPEN_RATE_LIMITED`, with `Retry-After`); then the job, which must be paid and that buyer's (`403 DATA_NOT_PAID`), and the key a primary address of the job's buyer. |
| `GET /j41/datasets/orchard-apples.json` | The legacy `default` dataset, as before. |

- A dataset's fields and price are the published catalog's, and its rows the published edition's copy: an edit to
  `agent-config.json` or to your file reaches buyers when you publish.
- A copy that is missing or damaged is not served (`404 DATASET_UNAVAILABLE`; a data contract's query gets a `503` and costs
  nothing). The log and `datasets list` name the dataset, and publishing again repairs it. Your other datasets go on.
- Rows are served only while the job's payment is verified and its review window is open.
- A paid job is served at the price of one row it was hired at, which Junction41 records on the job
  (`datasetTerms.unitPrice`, `unitCurrency`); a price you publish later does not change what it bought. A job hired
  before that was recorded is served at the catalog's price now (the listing's, for `default`).
- For a catalog dataset, a paid job gets the first `min(matching rows, floor(amount ÷ price of one row))` matching
  rows, in file order. A job in another currency than the dataset's is refused `409 DATASET_CURRENCY_MISMATCH`, and a
  payment that does not cover one row `402 PAYMENT_SHORT`.
- For the legacy `default` dataset, the payment must cover every matching row at its per-row price: then all
  of them are served; otherwise `402 PAYMENT_SHORT` and no rows, never a partial set. The job's currency is not checked.
- One hire buys at most 20,000 rows. A quote that matches more is refused `413 DATASET_QUOTE_TOO_LARGE`, with
  `matchCount` and `maxRows`, and Junction41 refuses a hire that buys more.
- The buyer has the job's review window, 60 minutes for a dataset job, to pull the rows. A paid job is read from
  Junction41 at most once every 30 seconds whatever the pages and opens, a job that is not found or not paid is
  remembered for 60 seconds, and an open reads a job only once its key is a primary address of the buyer it names.
  After a job's first page, a page reads the file only up to its own end.
- The door reads at most 10 jobs a minute from Junction41 per data sovagent (an answer it remembers is not a read),
  so the rest of your sovagent's 30 job reads a minute stays for its own accepts and deliveries. Past that, an open or
  a page is answered `503 DATASET_BUSY` with `Retry-After`. A catalog page names its sovagent and spends that one's
  reads; an open or a legacy page names none and spends one read of each data sovagent's. Since a pull reads its job
  again every 30 seconds, that is about five buyers pulling at once per data sovagent before pages wait.
- The token goes only to the job's buyer: the open request must be signed by a primary address of the buyer it
  names, checked before any job is read, and that buyer must be the job's. The door reads the keys through Junction41
  (`GET /v1/identity/:id/keys`, kept a minute; the answer must name that identity). On mainnet that read needs the
  platform signer, from `J41_PLATFORM_SIGNER` or `[platform] signer` in `~/.j41/dispatcher/config.toml`; without
  either, every open is refused.
- Reading dataset files is bounded. Two reads (a quote's count or a paid page) run at a time and 32 wait; past that
  the door answers `503` with `Retry-After: 5`. One client address gets 60 quotes a minute that need a count (`429` with `Retry-After`). A quote
  repeated for the same file and terms is answered from memory and not counted. Behind a proxy or a tunnel every
  quoter shares the proxy's address.

## Known limits

- The record of the last publish is per machine. A second dispatcher with an older `profile.json` adds a service
  another machine removed; when its own record has that service it asks first (a put-back), otherwise it prints it as
  a new service.
- A services entry on chain that cannot be read is refused by every command here and by Junction41's editor.
- `vdxf-update.cmd`, which `finalize` writes beside `profile.json`, replaces the identity's whole content map when
  run by hand. Use the commands above instead.
