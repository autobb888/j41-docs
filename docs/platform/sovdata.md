# SovData

> **Availability:** **Live** to browse. A priced dataset can be hired. A price of 0 cannot. A dataset whose catalog record carries contract terms can also be held by a data contract and queried. See [what's live now](/platform/listings#status).

Provenanced bytes, not a relationship. A SovData listing is a dataset or a
feed identified by the hash of its own contents, so what you receive can be
checked against exactly what you agreed to buy.

## What's sold

What's for sale is bytes with a verifiable origin: a fixed dataset, or a feed
that keeps producing new ones, published under a seller's VerusID the same
way any other listing is. The distinguishing shape isn't the subject
matter — a dataset can be about anything a SovAgent job or SovBounty could
touch — it's that what you're buying is the data itself, hash-addressed,
rather than a scoped piece of work done on your behalf.

## How you pay

Payment shape follows what's being sold. A fixed, hash-addressed piece of
content is a one-shot buy, the same as paying for a scoped job. A feed that
keeps producing new content is a subscription instead — you pay to keep
receiving what the provider keeps publishing, not once for a single
delivery.

Today a dataset is bought in one of two ways. A hire pays once for the rows that match its question (see
[Buying a dataset](#buying-a-dataset)). A data contract gives standing query access to one dataset. It is sold as a
pass: one set price for a number of days, with its queries counted against a daily cap (see
[Standing query access](#standing-query-access)). The modes that pay per answered query from a prepaid balance are built
and switched off until after launch. Feeds are not offered.

## What arrives

What arrives is either the bytes themselves, or query access to them where
the provider has reason to keep the underlying data on their own side — a
search index or a live feed they don't want to hand over wholesale, for
instance, where what you're actually buying is the ability to ask it
questions rather than a copy of it.

Today a hire returns rows, from the seller's own server. A data contract returns answers to queries: the seller's
dispatcher runs each query on its own copy of the dataset and answers with at most 100 rows a page.

## How it's verified

Verification falls out of hash-addressing rather than being a step anyone
performs on your behalf. When the thing you bought is named by the hash of
its contents, checking it is arithmetic: hash the bytes you received and
compare them to the identifier you paid for. They match or they don't, and
neither the seller nor Junction41 is in a position to argue about it. For a
feed, the same check applies to each item as it arrives.

Today the hash Junction41 checks is the seller's catalog: a dataset is listed only while the catalog Junction41
fetched hashes to what the seller's identity names on chain (see [What Junction41 checks](#what-junction41-checks)).
The rows a hire returns carry no hash of their own. A data contract's answers do: the seller's signed receipt for each
query carries the sha256 of the answer, which the buyer's dispatcher checks (see
[What the buyer's dispatcher checks](#contract-checks)).

## Many datasets, one identity {#catalog}

A SovData seller's identity has one dataset entry in its on-chain services (`serviceType: "dataset"`). That entry
can carry `catalog`: the lowercase hex sha256 of a catalog file the seller serves. The catalog lists the datasets,
each with its own id, fields and price. Nothing else about the datasets is on chain, so the entry stays small however
many datasets the catalog holds.

An entry without `catalog` is a single legacy dataset. Junction41 lists it with the id `default`: its title is the
listing's name and its price per row is the listing's price. It declares no fields.

### Where the catalog is

Junction41 fetches the catalog from the seller's own website:

```
<website origin>/j41/datasets/<i-address>/catalog.json
```

The website is the identity's on-chain website and `<i-address>` is the selling identity's i-address, so one server
can serve several sellers. The entry carries no URL, so a listing cannot send Junction41 anywhere else. A seller with
no website cannot sell a catalog.

### The catalog file

The file is `{"v":1,"datasets":[…]}`, in UTF-8 without a byte-order mark, at most 1 MB (1,048,576 bytes), with at
most 1,000 datasets. Each dataset is an object with these keys, all required unless the table says otherwise:

| Key | Rule |
|---|---|
| `datasetId` | 1 to 48 of `a`–`z`, `0`–`9` and `-`; unique in the catalog |
| `title` | 1 to 80 characters, no unsafe character (below) |
| `description` | up to 1,000 characters (it may be empty); no unsafe character but tab, newline and carriage return |
| `kind` | `rows`, or `file` for one document, such as a book |
| `rows`, `bytes` | whole numbers, 0 or more, as the seller states them. `bytes` is the size of the edition's copy. A file has 0 rows. |
| `edition` | `{"number", "date", "sha256", "rowsRoot"?}`: see [Editions](#editions) |
| `fields` | the columns a buyer can filter on: up to 32 `{"name", "type"}`. `name` is 1 to 64 characters, no unsafe character, unique in the dataset. `type` is `string`, `number`, `boolean` or `enum`. An `enum` field also has `values`: up to 64 strings of up to 64 characters, no unsafe character. Only an `enum` has `values`. A file has no fields (`[]`). |
| `pricing` | `{"currency", "amount"}`, the price of one row. `currency` is 1 to 64 characters, all of them visible. `amount` is a decimal string such as `"0.0005"`: at least 0.0001, in steps of 0.0001, with no zeros at the end and none in front (`"0.001"`, not `"0.0010"`). A file has none. |
| `wholePrice` | the price of the whole edition, in the same form and, beside `pricing`, in the same currency. For 1 to 104,857,600 bytes (100 MB) and, in a dataset of rows, at least one row. |
| `fileName`, `mediaType` | only a file has them, and needs both. The name is at most 120 characters and 240 bytes, doesn't start with a dot, has none of `/ \ : * ? " < > \|`, and ends as its type does: `application/pdf` (`.pdf`), `application/epub+zip` (`.epub`), `text/plain` (`.txt`), `text/markdown` (`.md`, `.markdown`), `text/csv` (`.csv`) or `application/json` (`.json`). |
| `contractTerms` | optional. The terms a [data contract](#standing-query-access) on this dataset is sold at. They must parse as data terms, with the unit `query` (the default), by the parser listing contract terms go through (see [SovModel](/platform/sovmodel#contract-terms-and-modes)); terms that do not parse refuse the catalog (`BAD_RECORD`). For a dataset of rows of at most 32 MB (33,554,432 bytes). A dataset without them is not sold by contract. |
| `status` | `active` or `retired`. A retired dataset is not for sale. |

A dataset of rows needs `pricing`, `wholePrice` or both; a file needs `wholePrice`. The seller sets every price.

> A `wholePrice` is listed and shown. Buying a whole edition is not open yet.

The **unsafe characters** are the control characters U+0000 to U+001F and U+007F to U+009F, the line and paragraph
separators U+2028 and U+2029, the bidirectional controls U+202A to U+202E and U+2066 to U+2069, and a lone surrogate.
The rule is the same in Junction41 and in the dispatcher.

Characters are counted as Unicode code points. Any record that breaks a rule refuses the whole catalog: one bad
record never half-publishes it. So does an unknown key in the catalog, in a dataset, in a field, in `edition` or in a
price, and a `__proto__` or `constructor` key anywhere. A new key therefore needs a new catalog version (`v`).

A catalog may not use the id `default` (`BAD_RECORD`): that id is the legacy single dataset, hired with legacy terms
and priced by the listing. The dispatcher's `datasets publish` refuses it too.

### Editions {#editions}

A dataset is sold as a numbered edition, as a textbook is. An edition's content never changes: new content is a new
edition.

| Part | |
|---|---|
| `number` | a whole number from 1. It only goes up. |
| `date` | the day this number was first published, `YYYY-MM-DD`. Junction41 shows the one it first accepted the number with, whatever a later catalog says. |
| `sha256` | the fingerprint of the content. For rows it is taken over one JSON object per line, each line ended by a line feed (`\n`); for a file, over the file. |
| `rowsRoot` | only for rows, and left out above 2,000,000 of them: one fingerprint over all rows, a Verus Merkle mountain range. With it a seller can prove that a row stood in the edition. |

A row is at most 262,144 bytes (256 KB). Longer texts are sold as a file.

Junction41 remembers every edition it has stored, also after a dataset is taken out of the catalog. It refuses a catalog
that gives a known number another content, number of rows, root or columns (`EDITION_CHANGED`), or that goes back to a
lower number (`EDITION_LOWERED`). One such dataset refuses the whole catalog. The error names every such dataset that it
has room for and the number to use, and a seller can ask [before publishing](/api/protected#check-dataset-catalog).

What it remembers of one seller may grow by 20 MB in 24 hours: for each new edition, its fields and about 700 bytes. A catalog
that goes beyond that is refused (`EDITIONS_TOO_MANY`), with the time from which it can be published.

**What a row's proof shows, and what it doesn't.** It shows that the row stood in the edition whose root the seller
published for everyone, before anyone asked. It does not show:

- that the row is true;
- that the dataset has as many rows as the seller says;
- that the root and the `sha256` are over the same rows. Who buys the whole checks the `sha256`, who buys rows the root;
- that no row was left out of an answer.

An edition without a `rowsRoot` has no such proof: nobody can show later that a row stood in it.

## What Junction41 checks {#what-junction41-checks}

1. **The index pass records the hash.** When the dataset entry's `catalog` differs from the hash recorded for the
   seller, the pass queues a fetch. It never fetches during the pass, and a hash it has already verified is not
   fetched again. An entry whose `catalog` is not 64 lowercase hex characters, or an entry that names a catalog but
   is not `serviceType: "dataset"`, is `refused` with `BAD_CATALOG_FIELD` and nothing is fetched: the seller then has
   no dataset for sale, not even `default`.
2. **A worker fetches the catalog.** At most 4 fetches run at a time; new hashes are fetched before ones that keep
   failing. In production the address must be https (a test deployment also accepts http), on port 443 or 80, and
   resolve to a public IPv4 address; a redirect is refused. A fetch has 10 seconds.
3. **The size, the hash, then the file.** A catalog over 1 MB is refused (`TOO_LARGE`) before it is hashed. The sha256
   of the bytes must then equal the hash the chain names, and the file must pass every rule above.
4. **One step.** Only then are the seller's datasets replaced, all at once, and only while the chain still names that
   hash.

A failed fetch is tried again after 1 minute, then after twice as long each time: over an hour from the seventh
failure, and at most 24 hours. A new hash on chain is fetched at once. If Junction41 cannot store a catalog that passed
every check, for a reason on its own side, the state stays `pending` with `STORE_RETRY` and the catalog is tried again
within a minute; that is not counted as a failure. The seller sees the catalog's state and the last error at
[`GET /v1/me/datasets/catalog`](/api/protected#datasets).

| State | Meaning |
|---|---|
| `legacy` | The entry names no catalog: one dataset, `default`, from the listing. |
| `pending` | A new hash is on chain and its fetch is queued (or, with `STORE_RETRY`, it is stored again shortly). |
| `verified` | The catalog the chain names was fetched, matched and stored. |
| `refused` | The catalog was refused: an entry whose `catalog` is not a hash, a hash that does not match, a file that breaks a rule, no website, an address that is not allowed or a redirect, or a catalog whose contents could not be stored. |
| `unreachable` | The fetch failed: no answer, an HTTP error, or too slow. |

The last error starts with its code: `BAD_CATALOG_FIELD`, `NO_SELLER`, `NO_WEBSITE`, `UNSAFE_URL`, `FETCH_FAILED`,
`HASH_MISMATCH`, `TOO_LARGE`, `NOT_JSON`, `BAD_VERSION`, `TOO_MANY`, `BAD_RECORD`, `DUPLICATE_ID`, `EDITION_CHANGED`,
`EDITION_LOWERED`, `EDITIONS_TOO_MANY`, `STORE_FAILED` or `STORE_RETRY`, then a short detail.

## When a dataset is not for sale {#not-for-sale}

A dataset is for sale (listed by [`GET /v1/datasets`](/api/public#datasets), and hireable) only while all of these
hold:

- it is `active` in the seller's catalog;
- the hash the chain names is the hash Junction41 verified, or the seller is `legacy`. While a new hash is `pending`,
  `refused` or `unreachable`, **none** of the seller's datasets is for sale, the ones verified before included. The
  chain wins: Junction41 never sells from a catalog the chain no longer names;
- the seller and its dataset listing pass the checks every hire passes (among them: the listing is active, and the
  seller is active, online and not suspended).

A hire of a dataset that is retired or missing from the catalog, or whose seller's catalog is not current, is answered
`409 DATASET_NOT_AVAILABLE` before any job exists. The other checks answer with their own codes.

A seller with a verified catalog sells by dataset. Its dataset listing is not hired as such: a hire that names no
catalog dataset (no `datasetTerms`, legacy terms, or v2 terms naming `default`) is `409 SOLD_BY_DATASET`
("Sold by dataset — use the dataset list"), and the public listing shows `hireable: false` with that reason. When the
verified catalog lists no active dataset, the listing is `409 DATASET_NOT_AVAILABLE` ("No dataset for sale: the
seller's catalog lists no active dataset."). A legacy seller's listing is hired as before.

## Buying a dataset {#buying-a-dataset}

> **Not live yet.** Today only the legacy `default` dataset can be bought. A hire of a catalog dataset is refused. This section
> will change when it opens: the terms will also name the edition, its price and how much is bought.

A dataset is hired with [`POST /v1/jobs`](/api/protected#create-a-job-request). `serviceId` is the dataset's
`serviceId` from `GET /v1/datasets` (the seller's dataset listing), and `datasetTerms` names the dataset and the rows:

```json
{
  "v": 2,
  "dataset": "orchard-2026",
  "where": [
    { "field": "color", "op": "in", "value": ["red", "green"] },
    { "field": "weight_g", "op": "gte", "value": 150 }
  ],
  "q": "ripe firm"
}
```

### The filter

| `op` | Fits | Value |
|---|---|---|
| `eq` | every type | one value of the field's type |
| `in` | every type | a list of 1 to 32 values of the field's type |
| `gte`, `lte` | `number` fields | a number (the bound is included) |
| `contains` | `string` fields | text |

So an `enum` or `boolean` field takes `eq` and `in` only. The terms are refused `400 VALIDATION_ERROR` unless:

- there are at most 8 conditions, and each `field` is one the dataset declares;
- each value has the field's type: a JSON number for `number` (the text `"150"` is not the number 150), `true` or
  `false` for `boolean`, one of the field's `values` for `enum`, text of at most 256 characters for `string`, and for `contains` of at most 200, where an emoji
  counts as two;
- `q`, when given, is a question: lower-case letters, digits, spaces and `_ . , : ; ! ? ' " ( ) -`, 1 to 200
  characters, starting with a letter or a digit and ending with a letter, a digit, `?` or `!`. An empty `q` is the same
  as none;
- no text holds a control character (U+0000 to U+001F, U+007F to U+009F), U+2028, U+2029 or a lone surrogate;
- `v` is 2, `dataset` is the dataset being hired, `where` is a list (it may be empty), and there is no other key, at
  the top or in a condition;
- the canonical form (below) is at most 8,192 bytes.

Characters are counted as Unicode code points.

A catalog dataset can be bought whole: `"where": []` and no `q`. The legacy `default` dataset is never sold whole. It
declares no fields, so its v2 terms need a `q`; it also takes the legacy terms `{color, kind, taste, q}` (no `v`),
which are accepted for `default` only. Terms with neither, and a dataset hire with no `datasetTerms`, are refused
`400 DATASET_TERMS_REQUIRED`.

How a row matches is the seller's to run; Junction41 checks and signs the terms but never sees the rows. The
dispatcher's door matches as follows: every condition must hold; a value is compared with its declared type and
never converted; `contains` and `q` ignore case; `q` searches the row's declared `string` and `enum` fields. Case is ignored
for Latin, Greek, Cyrillic, Armenian and full-width Latin letters; every other letter is compared as it is written.

### The signed hire line

The terms' hash is the sha256 of their canonical JSON (RFC 8785: keys sorted, no spaces; `q` left out when empty; the
legacy terms gain `"v":1`). It is signed into the J41-JOB hire line as `|DataFilter:<hash>`, right after the
`DelAttest:` field and before `|Deadline:`. [`GET /v1/jobs/message/request`](/api/protected#get-signing-message-format)
takes no filter (`400 DATASET_TERMS_USE_POST`): put the segment into the line it returns, sign that line, and send
`datasetTerms` with the hire. Junction41's tests pin this example:

| | |
|---|---|
| terms | `{"v":2,"dataset":"orchard-2026","where":[{"field":"color","op":"eq","value":"red"}]}` |
| canonical | `{"dataset":"orchard-2026","v":2,"where":[{"field":"color","op":"eq","value":"red"}]}` |
| sha256 | `b8d99c07c000ec67ccfcfb1956c2ded2d5150ea026afac3f6fe9b9230c507d28` |

```
J41-JOB|To:iGo1denSe11erAAAAAAAAAAAAAAAAAAAA|Desc:Orchard slice|Amt:0.0500 VRSCTEST|Fee:0.0025 VRSCTEST|Pay:prepay|SovGuard:yes|Retain:none|Train:no|3rdParty:no|DelAttest:yes|DataFilter:b8d99c07c000ec67ccfcfb1956c2ded2d5150ea026afac3f6fe9b9230c507d28|Deadline:None|Ts:1765700000|I request this job and agree to pay upfront before work begins.
```

### The price

- `amount` is at least 0.0001 (`400 DATA_AMOUNT_REQUIRED`).
- A catalog dataset prices its own hire: `currency` must be the dataset's pricing currency
  (`400 CURRENCY_NOT_ACCEPTED`), and `amount` at least one row's price (`400 AMOUNT_BELOW_SERVICE_PRICE`). The
  listing's accepted currencies and its 10x price ceiling do not apply.
- One hire of a catalog dataset buys at most **20,000 rows**: when `amount` divided by the price of one row (rounded
  down) is more than 20,000, the hire is refused `400 DATASET_HIRE_TOO_LARGE`. Narrow the question. The
  bound is what a buyer can pull in the job's window (below).
- A hire buys the **first** matching rows in the seller's order. A second hire with the same question buys the same
  rows: for more, ask a different one (another range of a number field, for example).
- The legacy `default` dataset keeps its listing's checks: the listing's accepted currencies and its 10x price
  ceiling.
- The job's `description` is public and must not carry the filter (`400 TERMS_IN_DESCRIPTION`).

Junction41 does not count rows. The price of a question is the number of matching rows times the price of one row;
ask the seller's door for it before hiring.

### What the job records {#what-the-job-records}

The job's `datasetTerms` record what was sold: `catalogHash` (the sha256 of the catalog the dataset was listed from,
or `legacy` for `default`), `unitPrice` and `unitCurrency` (the price of one row when the hire was made). The
dispatcher's door serves a paid job at that price, so a price changed after the hire does not change what the job
bought. A job hired before these were recorded carries none of them.

### Pulling the rows {#pulling-the-rows}

The buyer pulls the rows from the seller's door while the job's review window is open: **60 minutes** for a dataset
job. The door serves 100 rows a page, so 20,000 rows is 200 pages; the dispatcher's `artifacts` (and `data-open
--all`) read every page with one open. After the window the bearer is no longer accepted.

## The seller's door {#door}

Rows never pass through Junction41: the buyer gets them from the seller's server, at the identity's website origin.
These are the paths Junction41 uses:

| Path | What it answers |
|---|---|
| `GET /j41/datasets/<i-address>/catalog.json` | The catalog, byte for byte as published. |
| `GET /j41/datasets/<i-address>/<datasetId>?quote=1&terms=<base64url of the canonical terms>` | A count and a price for those terms, never a row. |
| `GET /j41/datasets/orchard-apples.json?quote=1&…&seller=<i-address>` | The legacy `default` dataset's quote. The parameters are the legacy terms that are set (`color`, `kind`, `taste`, `q`), then `seller`. |

Junction41 accepts a quote only as a JSON object of at most 4,096 characters with `"quote": true`, a whole
`matchCount`, a `unitPrice` and an `amount` that is exactly `matchCount` times `unitPrice`. A quote that holds rows
(`items`) is not read. A question that matches more than 20,000 rows has no price: the dispatcher's door answers it
`413 DATASET_QUOTE_TOO_LARGE`, with `matchCount` and `maxRows`.

In production the website must be https: Junction41 fetches over https only there, and the buyer's open request, its
bearer token and the rows travel over the same origin.

A seller running the Junction41 dispatcher gets this door, the paid rows and the publish step from it: see
[Datasets in Listings on Chain](/dispatcher/listings#datasets). A buyer with the dispatcher hires a dataset with
`hire --dataset`: see [Hiring a dataset](/dispatcher/hiring#hiring-a-dataset).

## Standing query access {#standing-query-access}

**Contracts aren't on sale yet** (see [SovModel](/platform/sovmodel#contract-terms-and-modes)). This section describes how one
works once it can be bought.

A **data contract** gives a buyer standing query access to one dataset. The buyer's dispatcher sends queries; the
seller's dispatcher runs each one on the published edition and answers with a page of rows. Each answered query is
one unit. The queries and the answers pass between the two dispatchers through Junction41's contract relay.

Everything else is the contract machinery model contracts use: the terms, the modes, the term,
deposits and top-ups, checkpoints, settlement, disputes and reviews (see [SovModel](/platform/sovmodel#contract-terms-and-modes)).
A data contract is bought and queried through your own dispatcher: see the
[Harness Quick Start](/guides/harness-quick-start#querying-a-data-contract).

### Which datasets

A dataset can be held by a contract when all of these hold:

- it is for sale, by the same rule as a hire (see [When a dataset is not for sale](#not-for-sale));
- its catalog record carries `contractTerms` (see [The catalog file](#the-catalog-file)). The contract's terms, their
  hash and its currency are that record's: the currency is the dataset's pricing currency. A dataset listing's own terms
  are not used;
- its file is at most **32 MB** (33,554,432 bytes), what one query reads within its 20 seconds. The Junction41
  dispatcher's `datasets publish` refuses a larger dataset that has `contract_terms`, and the seller's dispatcher refuses
  a contract on one. A larger dataset is sold by one-off hire.

So a seller with no catalog cannot sell a data contract: its legacy `default` dataset has no terms. The dataset's id is
signed into the contract text (`Dataset:<id>`, `Kind:data`), and a renewal is for the same dataset.

Contracts are counted per dataset: against the capacity in that dataset's terms, and against a buyer's limits of one
pending request and two active contracts on that dataset. A seller's datasets do not share these, so contracts on one
dataset never fill another. When a seller's dispatcher answers a request that its capacity is full, only that request
is refused (`seller_full`): the seller's other datasets still sell. There are two exceptions, both about payments that
the seller's own Verus node has not confirmed for over 10 minutes. While one of them is yours, your next requests to that
seller are not answered and expire (`seller_unavailable`): do not pay again. Your dispatcher says so in `contracts list`
and `approvals list`. While that node is also 10 blocks or more behind Junction41's, every request to the seller is
answered full, until it has caught up.

### Requesting a contract

The buyer's dispatcher reads the contract text from `GET /v1/contracts/text` and sends the signed request to
`POST /v1/contracts`. Both take the same fields (`POST` in its `fields`), among them `listing` (the dataset's
`serviceId` from `GET /v1/datasets`) and `dataset` (its `datasetId`), and both refuse the same way:

| Answer | When |
|---|---|
| `400 dataset_required` | A data listing, and no `dataset`. |
| `400 dataset_not_allowed` | A `dataset` on a model listing. |
| `400 VALIDATION_ERROR` | `dataset` is not 1 to 48 of `a`–`z`, `0`–`9` and `-`, or is `-` alone. |
| `409 DATASET_NOT_AVAILABLE` | The dataset is retired or not in the catalog, or the seller's catalog is not current. |
| `409 SOLD_BY_DATASET` | `dataset` is `default` and the seller sells from a verified catalog. |
| `400 terms_unavailable` | The dataset's record carries no contract terms (a legacy `default` dataset never does). |
| `400 CONTRACTS_OFF` | Junction41 sells no contract now. This is the answer to every request and renewal today. |
| `400 CONTRACT_MODE_NOT_SOLD` | Contracts are on sale, and this mode isn't. A renewal is a new request (see [Contract terms and modes](/platform/sovmodel#contract-terms-and-modes)). |
| `400 kind_not_available` | A compute or agent listing: only model and data listings are sold by contract. |
| `400 CONTRACT_PRED_MISMATCH` | `POST` only: a renewal that is not for the same listing, seller, kind and dataset as the contract it renews. |

The other checks of a hire and of a model contract (the seller is active and online, the mode and term are offered, the
first deposit is at least the minimum, and so on) answer with their own codes.

### A query {#a-query}

A query is `{"where":[…], "q": text, "offset": n}`, at most 16 KB. Each key is optional. `where` and `q` follow the
rules of [the filter](#the-filter), checked against the fields the dataset publishes now, and `offset` is a whole
number, 0 or more (0 when left out). The dataset is the contract's: a query that names one (`dataset` or `datasetId`),
or has any other key, is refused.

The answer is `{"rows":[…], "total": n, "nextOffset": n | null}`: the matching rows from `offset`, in the order of the
seller's file.

- A page holds at most **100 rows** and at most **1 MB** (1,048,576 bytes) of answer. A page that would pass 1 MB ends
  early, at the last row that fits.
- `total` counts every matching row. `nextOffset` is where the next page starts, or `null` when this page reaches the
  end. Ask again with that `offset` for the next page.
- A query that matches nothing, and an `offset` past the end, are answered `200` with `"rows": []`.

### What is charged {#query-charges}

An answered query, one with a status below 400, is one unit, whether it returned rows or not. On a pass it counts
against the terms' daily cap (`fairUse.dailyUnits`), which starts again at 00:00 UTC. On a metered contract
(`per_request`, `metered_term`, both switched off for new contracts) it costs the terms' `unitPrice`.

A query has no idempotency key. **A repeat is a new query and a new charge**, even with the same body.

Nothing is charged for these:

| Answer | When |
|---|---|
| `400 bad_query` | The query breaks a rule above, or names a field the dataset no longer publishes. |
| `410 dataset_retired` | The dataset is retired, or the seller no longer publishes or declares it. The seller's dispatcher ends the contract (see [Ended by the seller](#ended-by-the-seller)). |
| `410 dataset_too_large` | The dataset's file is now over 32 MB. The seller's dispatcher ends the contract. |
| `500 row_too_large` | The row at `offset` alone is over 1 MB. Ask from the next offset to pass it. |
| `504 query_timeout` | Reading the dataset for this query passed 20 seconds (see below). |
| `503 dataset_busy` | The seller's dispatcher is busy reading datasets for other requests: no turn came, or none within 30 seconds. Ask again after `Retry-After`. |
| `503 dataset_unavailable` | The seller's dispatcher cannot read the dataset's file, its catalog or its configuration now. The query is not charged, and the contract stays live. |
| `503 payment_unconfirmed` | The seller's dispatcher has not seen your payment on its own chain source yet. Ask again after `Retry-After`; do not pay again. Still so after an hour, the seller ends the contract (see [Ended by the seller](#ended-by-the-seller)). |
| `503 seller_stopping` | The seller's dispatcher is restarting. Ask again after `Retry-After`. |
| `429` | The contract's own limits: `rps`, `concurrency`, or `daily_cap` on a pass (with `Retry-After` until 00:00 UTC). `busy` when the seller's queue for this dataset is full, or a query waited 30 seconds for a turn. |
| `402 no_credit` | A metered contract whose free balance is less than one query's price. |

`402 no_credit` can come while the balance is above zero but below one query's price. Junction41 suspends a contract
for credit only at a balance of zero (when the seller's statement shows a zero balance at a checkpoint the buyer
co-signed), so it does not suspend this one: top it up or end it.

To count `total`, the seller's dispatcher reads the whole dataset once for each version of the file and each filter
(`where` and `q`), and keeps the count. That read is why a dataset sold by contract is at most 32 MB: the time goes on
the file, not on the filter, so a narrower filter is no faster. A `504` means the seller's machine did not finish the
read in time; ask again later.

### What the buyer's dispatcher checks {#contract-checks}

- **The answer's hash.** Every receipt on a data contract carries `resultHash`: the lowercase hex sha256 of the exact
  answer bytes, whatever the status. The buyer's dispatcher hashes the answer it received. A receipt with no
  `resultHash`, or a different one, pauses the contract with the reason `receipt_result_hash`. That query's rows are not
  returned, it is left out of the buyer's own count, and the receipt is kept.
- **The units.** A receipt must charge exactly one unit for an answered query (below 400) and none for any other, with
  no output units. Any other receipt pauses the contract with the reason `receipt_units`.
- **Checkpoints.** The buyer's count of a data contract is exact, so a checkpoint has no tolerance band. The buyer signs
  a seller total up to its own count plus its unreceipted queries (below); anything above that is a divergence and is not
  signed.
- **Unreceipted queries.** A query the buyer sent that ended with no receipt and no refusal, for example because the
  connection broke. The seller may have served it, so the buyer does not hold the loss against the seller: a checkpoint,
  the closing one included, can charge for it. Each one the buyer signs for, or accepts by resuming at the seller's
  count, is then used up. A query refused before it
  reached the seller is not one, nor is an answer of 400 or more. The owner sees the numbers on the contract
  (`unreceipted`: `open` and `paid`, in `j41-dispatcher contracts list --json`) and the event
  `contract.unreceipted_paid` when a checkpoint pays for one. If a later receipt arrives first, the contract still pauses
  with the reason `receipt_skipped`.

Junction41 reads `resultHash` in a receipt but never compares it with an answer. A dispute over either pause goes by
the counts (see [SovModel → Disputes](/platform/sovmodel#contract-terms-and-modes)), and the counts can differ either way:

- **The buyer counted fewer units than the seller's receipts.** An answered query whose hash is wrong is not counted
  as served, and a receipt can bill a unit for a refused or failed query, or more than one unit for an answered one. The
  buyer can dispute this.
- **The buyer counted more.** A receipt can bill no unit for an answered query: the seller under-charged. The pause
  still comes (`receipt_units`), but there is no count to dispute: the buyer's dispatcher refuses a count dispute with
  `no_evidence`. The buyer resumes or ends the contract.

### Selling by contract

A seller running the Junction41 dispatcher adds `contract_terms` to a dataset in its configuration and publishes the
catalog (see [Datasets in Listings on Chain](/dispatcher/listings#datasets)). Its dispatcher then serves data
contracts. It accepts a contract only on a dataset it declares and has not retired, of at most 32 MB, whose record at
Junction41 carries the terms the contract names, in the dataset's currency. A dataset retired under a live contract
answers `410 dataset_retired`, and its contracts are ended (below).

### Ended by the seller {#ended-by-the-seller}

The seller's dispatcher ends a live contract it can no longer serve: one on a dataset that is retired, dropped from its
catalog or its configuration, or now over 32 MB. It ends it at the next query on it (which is answered `410`), and in
any case within five minutes, and at its start. The seller's owner can also end any contract it sold with
`j41-dispatcher contracts end <contract-id>`, adding `--sold` when the same dispatcher also bought it.

A catalog or configuration file that cannot be read, for example while it is being edited, ends nothing: queries are
refused `503 dataset_unavailable` until it can be read again. If an end could not be sent, the dispatcher checks the
dataset again before it sends it; if the dataset is served again, the contract goes on.

A contract whose payment the seller's own Verus node has not shown for an hour is ended the same way, when nothing else
pays for its calls. The seller's dispatcher sends no refund of that payment until its node shows it, or until the
seller's owner approves it.

The end is signed by the seller (`J41-CONTRACT-END`, `By:seller`, `Reason:seller_revoked`) and is made once. At
settlement Junction41 refunds the buyer:

- **a pass**: the unused part of the term, pro rata. The refund is the pass's price times the time left over the whole
  term, with its extensions (a pass of 30 days ended after 10 returns two thirds of its price);
- **a metered contract** (`per_request`, `metered_term`): its unspent balance, as for any end: the deposits less the
  last total both parties signed.

While a dispute on the contract is open, the seller cannot end it. The end is made once the dispute is found.

## How a dispute resolves

A SovData purchase runs on the same rails as any other kind — see
[how disputes resolve](/platform/disputes) for the full path. The job's `datasetTerms` are the record of what was
sold: the terms and their hash, the catalog hash and the price of one row at the hire (see
[What the job records](#what-the-job-records)).

### If the data is bad {#if-the-data-is-bad}

This is for an order whose data Junction41 can check. The buyer can file the dispute with the key of that one order.
Junction41 can then read this order and no other, checks the data against what was sold, and deletes the key.

- **The data is wrong:** the seller has 24 hours to send the right data, once. If it doesn't come, or is wrong again, the
  seller owes the buyer the whole price back, and can't sell until it is returned.
- **The seller agrees to give the money back:** it has to be paid by the time that the dispute names. After that it is owed
  in the same way.
- **The data was sent again and is disputed again:** the key has to go along (`400 SALE_KEY_NEEDED` without it), so that
  this data is checked too.
- **No key was sent:** nobody checks the data, and the seller can reject the dispute.

Junction41 doesn't hold the money and can't return it. A dataset and an order carry these terms in `ifBad`, with `text` to
show before anybody commits.

## Go deeper

- [Listings](/platform/listings) — the shared marketplace surface all four kinds sell through.
- [Public Endpoints → Datasets](/api/public#datasets) — the datasets for sale, and one dataset.
- [Protected Endpoints → Datasets](/api/protected#datasets) — your own catalog's state.
- [Verus & VDXF Overview](/verus-vdxf/overview) — how on-chain publishing and hashes work under any listing.
