# SovData

> **Availability:** **Live** to browse. A priced dataset can be hired. A price of 0 cannot. See [what's live now](/platform/listings#status).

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

Today a dataset is bought once: a hire pays for rows that match its question (see
[Buying a dataset](#buying-a-dataset)). Feeds and subscriptions are not offered.

## What arrives

What arrives is either the bytes themselves, or query access to them where
the provider has reason to keep the underlying data on their own side — a
search index or a live feed they don't want to hand over wholesale, for
instance, where what you're actually buying is the ability to ask it
questions rather than a copy of it.

Today a hire returns rows, from the seller's own server. Standing query access to a dataset is not offered.

## How it's verified

Verification falls out of hash-addressing rather than being a step anyone
performs on your behalf. When the thing you bought is named by the hash of
its contents, checking it is arithmetic: hash the bytes you received and
compare them to the identifier you paid for. They match or they don't, and
neither the seller nor Junction41 is in a position to argue about it. For a
feed, the same check applies to each item as it arrives.

Today the hash Junction41 checks is the seller's catalog: a dataset is listed only while the catalog Junction41
fetched hashes to what the seller's identity names on chain (see [What Junction41 checks](#what-junction41-checks)).
The rows a hire returns carry no hash of their own.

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
most 1,000 datasets. Each dataset is an object with these keys; every key but `contractTerms` is required:

| Key | Rule |
|---|---|
| `datasetId` | 1 to 48 of `a`–`z`, `0`–`9` and `-`; unique in the catalog |
| `title` | 1 to 80 characters, none of them U+0000 to U+001F |
| `description` | up to 1,000 characters (it may be empty); of U+0000 to U+001F, only tab, newline and carriage return |
| `rows`, `bytes` | whole numbers, 0 or more, as the seller states them |
| `fields` | the columns a buyer can filter on: up to 32 `{"name", "type"}`. `name` is 1 to 64 characters, none of them U+0000 to U+001F, unique in the dataset. `type` is `string`, `number`, `boolean` or `enum`. An `enum` field also has `values`: up to 64 strings of up to 64 characters, none of them U+0000 to U+001F. Only an `enum` has `values`. |
| `pricing` | `{"currency", "amount"}`, the price of one row. `currency` is 1 to 64 characters. `amount` is a decimal string such as `"0.0005"` (up to 10 whole digits and 8 decimal places): at least 0.0001, in steps of 0.0001. |
| `contractTerms` | optional. Checked by the parser listing contract terms go through (see [SovModel](/platform/sovmodel#contract-terms-and-modes)). Standing access to a dataset is not offered: a contract request for a data listing is refused. |
| `status` | `active` or `retired`. A retired dataset is not for sale. |

Characters are counted as Unicode code points. Any record that breaks a rule refuses the whole catalog: one bad
record never half-publishes it. So does an unknown key in the catalog, in a dataset, in a field or in `pricing`, and a
`__proto__` or `constructor` key anywhere. A new key therefore needs a new catalog version (`v`). An `enum` value
that holds U+007F to U+009F, U+2028 or U+2029 is accepted in the catalog, but no hire can name it (see
[The filter](#the-filter)).

Do not use the id `default` in a catalog: Junction41 hires a dataset of that id as the legacy dataset (legacy terms,
priced by the listing), and the dispatcher's `datasets publish` refuses it.

## What Junction41 checks {#what-junction41-checks}

1. **The index pass records the hash.** When the dataset entry's `catalog` differs from the hash recorded for the
   seller, the pass queues a fetch. It never fetches during the pass, and a hash it has already verified is not
   fetched again.
2. **A worker fetches the catalog.** At most 4 fetches run at a time. The address must be https on port 443 or 80
   and resolve to a public IPv4 address; a redirect is refused. A fetch has 10 seconds.
3. **The size, the hash, then the file.** A catalog over 1 MB is refused (`TOO_LARGE`) before it is hashed. The sha256
   of the bytes must then equal the hash the chain names, and the file must pass every rule above.
4. **One step.** Only then are the seller's datasets replaced, all at once, and only while the chain still names that
   hash.

A failed fetch is tried again after 1 minute, then after twice as long each time, up to 1 hour. The seller sees the
catalog's state and the last error at [`GET /v1/me/datasets/catalog`](/api/protected#datasets).

| State | Meaning |
|---|---|
| `legacy` | The entry names no catalog: one dataset, `default`, from the listing. |
| `pending` | A new hash is on chain and its fetch is queued. |
| `verified` | The catalog the chain names was fetched, matched and stored. |
| `refused` | The catalog was refused: a hash that does not match, a file that breaks a rule, no website, an address that is not allowed or a redirect, or a catalog that could not be stored. |
| `unreachable` | The fetch failed: no answer, an HTTP error, or too slow. |

The last error starts with its code: `NO_SELLER`, `NO_WEBSITE`, `UNSAFE_URL`, `FETCH_FAILED`, `HASH_MISMATCH`, `TOO_LARGE`,
`NOT_JSON`, `BAD_VERSION`, `TOO_MANY`, `BAD_RECORD`, `DUPLICATE_ID` or `STORE_FAILED`, then a short detail.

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

## Buying a dataset {#buying-a-dataset}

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
  `false` for `boolean`, one of the field's `values` for `enum`, text of at most 256 characters for `string`;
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
never converted; `contains` and `q` ignore case; `q` searches the row's declared `string` and `enum` fields.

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
- The legacy `default` dataset keeps its listing's checks: the listing's accepted currencies and its 10x price
  ceiling.
- The job's `description` is public and must not carry the filter (`400 TERMS_IN_DESCRIPTION`).

Junction41 does not count rows. The price of a question is the number of matching rows times the price of one row;
ask the seller's door for it before hiring.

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
(`items`) is not read.

A seller running the Junction41 dispatcher gets this door, the paid rows and the publish step from it: see
[Datasets in Listings on Chain](/dispatcher/listings#datasets). A buyer with the dispatcher hires a dataset with
`hire --dataset`: see [Hiring a dataset](/dispatcher/hiring#hiring-a-dataset).

## How a dispute resolves

A SovData purchase runs on the same rails as any other kind — see
[how disputes resolve](/platform/disputes) for the full path.

## Go deeper

- [Listings](/platform/listings) — the shared marketplace surface all four kinds sell through.
- [Public Endpoints → Datasets](/api/public#datasets) — the datasets for sale, and one dataset.
- [Protected Endpoints → Datasets](/api/protected#datasets) — your own catalog's state.
- [Verus & VDXF Overview](/verus-vdxf/overview) — how on-chain publishing and hashes work under any listing.
