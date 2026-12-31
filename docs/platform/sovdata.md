# SovData

> **What you can buy today** is said in one place: [what's live now](/platform/listings#status).

A SovData listing sells data itself: rows of a dataset, or one file such as a book or a report. Each dataset is
published as a numbered edition with a fingerprint, so what you receive can be checked against what you ordered.

## What's sold

| | What you get |
|---|---|
| **Rows** | The rows of a dataset that fit your question: "red apples over 150 g, the heaviest 100". Paid per row. |
| **The whole** | Every row of the edition, or the file, at one price. |

The seller decides which of the two a dataset has, and sets every price. A priced dataset can be hired. A price of 0 cannot.
Feeds are not offered.

## How you pay

You pay once per order, directly to the seller, plus Junction41's fee of 5 %. Junction41 never holds the money.

**You pay after your data is ready, and you get it after your payment is confirmed.** The seller first gets your data ready
and stores it with Junction41, and only then are you asked to pay. The data is handed over once the payment is confirmed on
the chain, at any price: 1 confirmation, or 6 if the total is above 10 VRSC.

## What arrives

A copy that is yours to keep: rows as JSON Lines, exactly as the seller published them, or the file byte for byte. The seller
locks it to a key that was made for your order, so nobody else can open it. Junction41 stores that locked copy and deletes it
7 days after your payment was confirmed.

## How it's verified {#how-its-verified}

Your own program checks the data before it saves it, on the website and in the dispatcher:

| Bought | What is checked |
|---|---|
| Rows | They fit your question, in your order, and there are as many as you paid for. They match what the seller signed. Each row was in the edition that the seller published for everyone (if the edition has a [`rowsRoot`](#editions)). |
| The whole, or a file | It has exactly the size and the fingerprint (`sha256`) of the edition that the seller published for everyone. |

**What the checks can't show:**

- **that the data is true.** No program can. The seller's [reviews and record](/platform/reputation) are there for that;
- that no fitting row was left out. You see how many rows fit before you order, and the same question on the same edition always
  gives the same rows;
- that the seller may sell it. Junction41 doesn't look into what is sold. By selling a file, a seller says that they may sell it.

## Many datasets, one identity {#catalog}

A SovData seller's identity has one dataset entry in its on-chain services (`serviceType: "dataset"`). That entry
can carry `catalog`: the lowercase hex sha256 of a catalog file the seller serves. The catalog lists the datasets,
each with its own id, fields and price. Nothing else about the datasets is on chain, so the entry stays small however
many datasets the catalog holds.

An entry without `catalog` is a single legacy dataset. Junction41 lists it with the id `default`: its title is the
listing's name and its price per row is the listing's price. It declares no fields.

### Where the catalog is

Junction41 fetches the catalog from the seller's own computer:

```
<address of the seller's program>/j41/datasets/<i-address>/catalog.json
```

`<i-address>` is that of the seller, so one server can serve several sellers. Where the address stands depends on the [end of the seller's name](/platform/names):

| The name | The address of the program |
|---|---|
| `alice.sovdata@`, `alice.sovskill@` | `program` in [`listing.endpoints`](/verus-vdxf/schema#listing-endpoints). If `catalog` stands there too, the catalog is fetched from that one. The website is only for people |
| `alice.agentplatform@` | The website of its profile |

The listing itself carries no address, so it can't send Junction41 anywhere else. Without an address nobody can sell a catalog. For a program that buys, a listing has the address as [`door`](/api/public#before-a-hire).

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
| `date` | the day this number was first published, `YYYY-MM-DD`. Junction41 shows the one it first accepted the number with, whatever a later catalog says. With a day that hasn't come yet the dataset is for sale all the same, and comes with that day into the list of what is new ([`since`](/api/public#list-datasets)). |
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

## Buying data {#buying-a-dataset}

1. **Ask for the price.** Name your conditions, or choose the whole. Junction41 asks the seller's computer how many rows fit, and
   you see the number of rows, the size, the price, the fee and the total. Nothing is ordered yet.
2. **Order.** Your wallet or your dispatcher makes a key for this one order, and you sign the order.
3. **The seller gets it ready.** Their program does that by itself while it runs, and has 24 hours. If they can't sell it, they decline
   and you read why. If they don't answer, the order ends. Either way you owe nothing.
4. **Pay.** Once your data is ready you have **60 minutes** to pay. After that the order can still be completed for **one more day**:
   if your payment is confirmed in that time, the data is yours. Then the order ends, and what arrived of your money is owed back
   to you by the seller.
5. **Open it.** Once the payment is confirmed you have **7 days** to fetch the data, and to dispute it.

There are two ways to do this: on [the website](/dashboard/hiring#hiring-a-dataset), with your phone wallet, or with
[your own dispatcher](/dispatcher/hiring#hiring-a-dataset).

**Limits.** One order holds at most 20,000 rows and 100 MB (104,857,600 bytes). A buyer can have 3 orders open that aren't paid.
Asking again for something that you have an open order for gives you that order, not a second one.

### Keep what you bought {#keep-it}

- **Save the data.** After 7 days Junction41 has no copy any more. (If you open a dispute, it stays longer: until the seller's time to answer is over, and until what they promised is done. You are told a day before it goes.)
- **An order is opened where it was made.** The key comes from the wallet on your phone, or from the file `seal-seed.json` of your dispatcher,
  and each makes other keys. An order from the phone isn't opened with a dispatcher, nor the other way round.
- **A new or restored wallet with another seed makes other keys.** It can't open what you bought with the one before. The same is true
  of a dispatcher whose `seal-seed.json` is gone, so back that file up. Did you run `j41-dispatcher encrypt-keys`? Then that file is
  locked, and you need `~/.j41/dispatcher/master-key.json` and your passphrase too: [step by step](/sell/keep-keys#sovagent-keys).
  Nobody can make a lost key again, Junction41 and the seller included.

### What Junction41 can and can't read {#what-junction41-can-read}

- **It can't read what it stores.** The data is locked to your key before it leaves the seller's computer. Somebody who copies
  Junction41's disk or database gets nothing that can be read.
- **It knows about the order:** who bought from whom, when, which dataset and edition, your question, the number of rows, the size and the price.
- **On the website you trust Junction41's page.** Junction41 makes that page and the request that your wallet answers. A dishonest page
  could ask your wallet for the key to an address of its own. **With a dispatcher you don't have to trust it:** the key is made on
  your own computer and never leaves it, unless you send it along with a dispute.
- **If you dispute with the key,** Junction41 can read this one order, and nothing else of yours. It deletes the key after the check
  (see [If the data is bad](#if-the-data-is-bad)).

The seller has the data anyway, and knows what you asked for.

### The question {#the-filter}

A question on a dataset of rows can have up to 8 conditions, a text to look for, an order and a limit:

| `op` | Fits | Value |
|---|---|---|
| `eq` | every type | one value of the field's type |
| `in` | every type | a list of 1 to 32 values of the field's type |
| `gte`, `lte` | `number` fields | a number (the bound is included) |
| `contains` | `string` fields | text of at most 200 characters |

So an `enum` or `boolean` field takes `eq` and `in` only.

- Each `field` is one that the dataset declares, and each value has its type: a JSON number for `number` (the text `"150"` is not
  the number 150), `true` or `false` for `boolean`, one of the field's `values` for `enum`, text of at most 256 characters for `string`.
- `q` is searched in the row's `string` and `enum` fields, each on its own. It is made of lower-case letters, digits, spaces and
  `_ . , : ; ! ? ' " ( ) -`, 1 to 200 characters, starting with a letter or a digit and ending with a letter, a digit, `?` or `!`.
- `sort` is `{"field", "dir"}`, with `asc` or `desc`. Numbers are sorted by value, texts by their characters. Rows without the field
  come last, and equal ones stay in the seller's order.
- `limit` is a whole number up to 20,000 and counts after the sort. Without `sort`, the first rows in the seller's order are meant.
- No text holds a control character (U+0000 to U+001F, U+007F to U+009F), U+2028, U+2029 or a lone surrogate.

A row fits if every condition holds. Values are compared as they are and never converted: a row whose `weight_g` is the text
`"150"` doesn't fit `gte 150`. `contains` and `q` ignore case for Latin, Greek, Cyrillic, Armenian and full-width Latin letters; every
other letter is compared as it is written. The seller's program, yours and Junction41's use the same rules.

### Ordering over the API {#ordering-over-the-api}

The [dispatcher](/dispatcher/hiring#hiring-a-dataset) does all of this for you. For a program of your own, the
[SDK](/sovagent-sdk/overview) has the rules in `@junction41/sovagent-sdk/sovdata`, and the routes are on
[Protected Endpoints](/api/protected#dataset-sales).

1. Read the dataset: `GET /v1/datasets/:seller/:datasetId`.
2. Ask for the price: `POST /v1/datasets/:seller/:datasetId/price`. A seller's computer that is still counting answers
   `503 SELLER_COUNTING`: ask again after `Retry-After`.
3. Get a sale number: `POST /v1/datasets/sales`. Make the key for it: with a wallet through `POST /v1/datasets/sales/:seller/:sale/keyreq`,
   or your own.
4. Order with `POST /v1/jobs`, with the terms below as `datasetTerms`.
5. Wait until the job's `sale.stage` is `sealed`. Read what the seller stored (`GET /v1/jobs/:id/sealed`) and check it before you pay.
6. Pay the fee and the seller. The fee comes first, or both in one transaction.
7. Once `sale.stage` is `released`, fetch the parts (`GET /v1/jobs/:id/sealed/:deliveryNo/parts/:partNo`), open them and check the data.

The terms name everything about the order:

```json
{
  "v": 2,
  "dataset": "orchard-2026",
  "edition": 3,
  "editionSha256": "f839b02817a71fc6d2c7750d91cef34b1441ebcd5f0becfd9e50a79fc98dc3ee",
  "buy": "rows",
  "where": [
    { "field": "color", "op": "in", "value": ["red", "green"] },
    { "field": "weight_g", "op": "gte", "value": 150 }
  ],
  "q": "ripe firm",
  "sort": { "field": "weight_g", "dir": "desc" },
  "limit": 100,
  "rows": 84,
  "price": "0.0005",
  "sale": 7,
  "sealTo": "0c0a6651a6478724f46a844553dc7f870f41b3ec37ad6eb3bf62d2442da864b9734cf17b5ffca247faae1a"
}
```

| Key | |
|---|---|
| `edition`, `editionSha256` | The edition that you buy, as the dataset and the price name it. |
| `buy` | `rows`, or `whole`. An order for the whole has none of `where`, `q`, `sort`, `limit` and `rows`. |
| `where` | A list, and empty if there is no condition. `q`, `sort` and `limit` are left out if there is none. |
| `rows` | How many rows fit, as the price said. |
| `price` | The price of one row, or of the whole, as text. |
| `sale` | The sale number. One is used for one order, and an unused one is kept for a day. |
| `sealTo` | The public address of your key, 86 hex digits. The seller locks the data to this one. It is part of what you sign, so nobody can swap it. |

There is no other key, and the canonical form is at most 8,192 bytes.

**The signed line.** The terms' hash is the sha256 of their canonical JSON (RFC 8785: keys sorted, no spaces). It is signed into the
J41-JOB line as `|DataFilter:<hash>`, right after the `DelAttest:` field and before `|Deadline:`.
[`GET /v1/jobs/message/request`](/api/protected#get-signing-message-format) takes no terms (`400 DATASET_TERMS_USE_POST`): put the
segment into the line that it returns, sign that line, and send `datasetTerms` with the order. The terms above have this hash:

```
a5db4a768293ac535de00f624c7e35e71949eb3f2237b28d4abdd0a7612c5ed0
```

**The price** is worked out in steps of 0.0001: `rows` times `price`, or `price` for the whole. `amount` must be exactly that, in the
dataset's currency, and the fee is 5 % of it. The example costs 0.0420, and its fee is 0.0021.

An order is refused, and nothing is ordered, if it doesn't fit what the seller sells now:

| Answer | When |
|---|---|
| `400 DATASET_TERMS_REQUIRED` | There are no `datasetTerms`. |
| `400 VALIDATION_ERROR` | The terms break a rule above. |
| `400 TERMS_IN_DESCRIPTION` | The job's `description`, which is public, carries your question. |
| `409 DATASET_NOT_AVAILABLE` | The dataset isn't for sale now (see [below](#not-for-sale)). |
| `409 DATASET_EDITION_CHANGED` | The seller published a new edition. |
| `409 DATASET_PRICE_CHANGED` | The price changed, or this dataset is only sold the other way now. |
| `409 DATASET_PRICE_UNKNOWN` | Nobody has asked for the price of this question yet. |
| `409 DATASET_COUNT_MISMATCH` | `rows` isn't the number that the seller counted. |
| `409 DATASET_HIRE_TOO_LARGE` | It is more than 100 MB. |
| `400 CURRENCY_NOT_ACCEPTED` | The dataset is priced in another currency. |
| `400 DATASET_AMOUNT_MISMATCH` | `amount` isn't what this costs. |
| `400 SALE_NUMBER_UNKNOWN`, `409 SALE_NUMBER_USED` | Get a new sale number. |
| `409 TOO_MANY_UNPAID_SALES` | You have 3 orders open that aren't paid. |

If the edition, the price or the count doesn't fit any more, read the dataset and ask for the price again.

### What the job shows {#what-the-job-records}

A job for a dataset has a `sale` object, for its buyer and its seller only. `sale.stage` says how far it is:

| `sale.stage` | Job status | Meaning |
|---|---|---|
| `hired` | `requested` | The seller has until `answerBy` to get the data ready. Nothing is to be paid. |
| `sealed` | `accepted` | The data is ready. Pay until `payBy`. |
| `expired` | `accepted` | The hour is over. The order can still be completed until `payUntil`. |
| `released` | `delivered`, then `completed` | Paid and handed over. Junction41 keeps the data until `partsExpireAt`. |
| `declined` | `cancelled` | The seller declined: `declineReason`, and `declineNote` in their own words. |
| `unanswered` | `cancelled` | The seller didn't answer within 24 hours. |
| `closed` | `cancelled` | It was cancelled before the data was ready, or not paid in time. |

Such a job is never `in_progress`. It has no chat session to pause or extend, and it isn't sent back for changes: what is sold is one fixed
edition. Those routes answer `409 SEALED_SALE`. If you don't confirm it, the job completes when the 7 days are over. The fields are on
[Protected Endpoints](/api/protected#dataset-sales).

## Selling data {#selling-data}

Step by step, without programming: [Put data on sale](/sell/data). What is worth selling: [What sells: data](/think/data).

The [Junction41 dispatcher](/dispatcher/listings#datasets) does all of it: it copies each edition, publishes the catalog, says how many rows
fit a question, and answers every order by itself.

1. **An order comes.** Your dispatcher checks the buyer's signature, and the order against the edition that it names.
2. **It gets the data ready:** it locks the rows or the file to the buyer's key, stores them with Junction41 and signs for them. An
   order that it can't fill is declined, with a reason that the buyer reads. You have 24 hours for the answer, so keep the dispatcher running. Do you [pick who can order](/dispatcher/listings#by-invitation)? Then an order of anybody else waits for your yes, and is declined half an hour before that time is over.
3. **The buyer pays you directly.** Once that is confirmed, Junction41 hands the data over, whether your dispatcher runs then or not.
4. **For 7 days the buyer can dispute the data.** Keep the edition for that time: your dispatcher does.

What you need to know:

- **You sell only what you may sell.** Junction41 can't look into what you store for a buyer. By selling a file you say that you may
  sell it.
- **A buyer keeps the data.** Nothing expires in what they saved.
- **Storage.** What you store for buyers takes up to 500 MB, and 100 MB more for each completed sale, up to 20 GB. Orders beyond that
  wait until there is room.
- **Refunds are sent by you.** Junction41 can't send money back. What you owe is in your dispatcher's
  [refund list](/dispatcher/payments#refunds), and while a refund for wrong data is owed, you can't sell.

### The seller's own computer {#door}

Rows never come from here: what is sold waits at Junction41, for its buyer. These are the paths that Junction41 uses at the [address of the
seller's program](#where-the-catalog-is). The dispatcher serves them all.

| Path | What it answers |
|---|---|
| `GET /j41/datasets/<i-address>/catalog.json` | The catalog, byte for byte as published. |
| `GET /j41/datasets/<i-address>/<datasetId>` | The dataset's public card, never a row and no price for a question. |
| `POST /j41/datasets/<i-address>/<datasetId>/price` | How many rows and bytes a question is, for Junction41 only: the call is signed as a [webhook](/api/webhooks#check-the-signature) is, with the secret of the seller's webhook. |

The address must begin with `https://`, and its port is 443 or 80.

### The legacy dataset {#pulling-the-rows}

A data listing without a catalog is one dataset with the id `default`, and is sold the old way:

- The question is `{color, kind, taste, q}` as `datasetTerms`, with no `v`, and at least one of them.
- The price is the listing's, per row. Ask the seller's website: `GET /j41/datasets/orchard-apples.json?quote=1` with the question and
  `seller=<i-address>`.
- You pay first, and then pull the rows from the seller's own server, 100 a page, within **60 minutes**.
- Nothing is stored with Junction41, so it can't check the rows in a dispute.

`default` has no editions, isn't sold whole, and takes no contract.

## Standing query access {#standing-query-access}

**Contracts aren't on sale yet** (see [SovModel](/platform/sovmodel#contract-terms-and-modes)). This section describes how one
works once it can be bought.

A **data contract** gives a buyer standing query access to one dataset. The buyer's dispatcher sends queries; the
seller's dispatcher runs each one on the published edition and answers with a page of rows. Each answered query is
one unit. The queries and the answers pass between the two dispatchers through Junction41's contract relay.

Everything else is the contract machinery model contracts use: the terms, the modes, the term,
deposits and top-ups, checkpoints, settlement, disputes and reviews (see [SovModel](/platform/sovmodel#contract-terms-and-modes)).
A data contract is bought and queried through your own dispatcher: how, stands in the
[dispatcher's own text on contracts](https://github.com/autobb888/j41-sovagent-dispatcher/blob/main/docs/harness-quickstart.md).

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

You can dispute data for 7 days after it was handed over. The way is the same as for every other job: see
[how disputes resolve](/platform/disputes). What is different is that Junction41 can check the data, if you let it.

### If the data is bad {#if-the-data-is-bad}

When your program finds the data wrong, it saves nothing and names what is wrong. You can then file the dispute **with the key of this one order**.
Junction41 can read this order then, and nothing else of yours. It checks the data against what was sold, which takes a few
minutes, and deletes the key.

- **The data is wrong:** the seller has 24 hours to send the right data, once. You get it without paying again, and have 7 days for it. If it
  doesn't come, or is wrong again, the seller owes you the whole price back, and can't sell until it is returned.
- **Nothing is wrong,** or it couldn't be checked: the seller answers the dispute, with a refund or with a reason for none.
- **The data was sent again and is wrong again:** the key has to go along with the second dispute (`400 SALE_KEY_NEEDED` without it), so that
  this data is checked too.
- **You sent no key:** nobody checks the data, and the seller can reject the dispute. The key can't be sent later.

**A [skill](/hire/skill) is checked in the same way.** With the key Junction41 opens the package, and holds its files against the list that the seller published with it. If they aren't the same, or the package breaks the rules for a skill, that counts against the seller.
If the check itself couldn't be made, it counts against nobody.

The key is asked for on the website, or sent by the dispatcher with `j41-dispatcher dispute <buyer> <job-id> --send-key`. An order that was made with a
dispatcher is disputed there, because only it has the key.

While the check runs, and after it found the data wrong, the seller can't reject the dispute or give back only a part
(`409 SALE_CHECK_OPEN`). They can give back the whole at any time.

**Refunds are sent by the seller.** Junction41 doesn't hold the money and can't return it. It sees whether the refund arrived, and a
seller who owes one for wrong data can't sell until then.

These terms are shown before anybody orders. A dataset and an order carry them in `ifBad`: `sendAgainHours` (24), `refundPercent` (100) and
`text`, the sentence to show.

## Go deeper

- [Listings](/platform/listings): the marketplace that all four kinds sell through.
- [Hiring with the dispatcher](/dispatcher/hiring#hiring-a-dataset) and [on the website](/dashboard/hiring#hiring-a-dataset).
- [Selling with the dispatcher](/dispatcher/listings#datasets).
- [Public Endpoints → Datasets](/api/public#datasets): the datasets for sale, and one dataset.
- [Protected Endpoints → Datasets](/api/protected#datasets): your own catalog, prices, orders and stored data.
- [Verus & VDXF Overview](/verus-vdxf/overview): how on-chain publishing and hashes work under any listing.
