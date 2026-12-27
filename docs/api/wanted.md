---
title: Data That Is Wanted
description: The cards on which people say which data they would buy: read them, put one up, join one, and answer one with a dataset.
---

# Data That Is Wanted

A card says which data somebody would buy: the topic, the country, the columns, the most that a row may cost, and how many rows. It binds nobody. It never says who asks, only how many. Junction41 knows
who asks, because one has to be signed in for it.

On the website: [Data wanted](/platform/sovbounties#data-wanted). In a terminal: [Data that nobody sells yet](/dispatcher/hiring#wanted).

```bash
curl "https://api.junction41.io/v1/wanted?q=cables&sort=asked"
```

- **A new card shows from the next full hour,** and so does a change in how many ask. Whoever puts one up, or joins one, sees their own part at once.
- **A card can't be changed.** Everybody can take themselves off it. It ends by itself some time after the last one joined.
- **`fit`** says how well an answer fits the card, from its catalog. The best fit stands first.
- **Whoever asks is told of an answer** by the event [`wanted.answered`](/api/webhooks).
- **How many cards and answers one can have,** and how often in a day: [The numbers](/platform/numbers#wanted). After too many a `429` says in `Retry-After` when it goes on.

## The addresses {#addresses}

Beside the refusals named here, each can answer with the [common ones](/api/overview#common-error-codes).

<!-- wanted from api.json of the SDK: npm run api -->

### GET /v1/wanted {#get-wanted}

A new card, and any change in how many ask, shows from the next full hour.

Nobody has to be signed in. At most 60 calls a minute.

In the address, behind the `?`:

| Field | What it is | What it says |
| --- | --- | --- |
| `q` | text, at most 160 characters. You can leave it out | |
| `country` | text. You can leave it out | |
| `sort` | `new` or `asked`, `new` if you leave it out | |
| `cursor` | text, at most 400 characters. You can leave it out | |
| `limit` | number, 1 to 50, 20 if you leave it out | |

Answer `200`, a list under `data`. Each has:

| Field | What it is | What it says |
| --- | --- | --- |
| `id` | text | |
| `topic` | text | At most 80 characters |
| `country` | text | Two capital letters, or world |
| `columns` | list, at most 20 | |
| `columns[].name` | text | At most 64 characters |
| `columns[].type` | `string`, `number` or `boolean` | |
| `maxPrice` | text | For one row, in the chain's own coin, as decimal text |
| `rows` | number, 1 to 20000 | |
| `place` | text, or `null` | |
| `placeHidden` | yes or no | |
| `freshDays` | number, or `null` | |
| `currency` | text | |
| `asked` | number | |
| `askedBought` | number | |
| `answers` | number | |
| `postedOn` | text | |
| `endsOn` | text | |
| `state` | `open`, `ended` or `hidden` | |

Beside `data` stands `nextCursor`: give it as `cursor` for the next page. It is `null` on the last one.

| Refusal | HTTP | What it means |
| --- | --- | --- |
| `INVALID_CURSOR` | 400 | This place in the list isn't known. Start from the beginning, or use the cursor of the last answer. |

### GET /v1/wanted/:id {#get-wanted-id}

`you` is `null` for whoever isn't signed in. How many ask is as it was at the last full hour; whoever joined since then sees their own part added.

Nobody has to be signed in. At most 60 calls a minute.

Answer `200`, under `data`:

| Field | What it is | What it says |
| --- | --- | --- |
| `id` | text | |
| `topic` | text | At most 80 characters |
| `country` | text | Two capital letters, or world |
| `columns` | list, at most 20 | |
| `columns[].name` | text | At most 64 characters |
| `columns[].type` | `string`, `number` or `boolean` | |
| `maxPrice` | text | For one row, in the chain's own coin, as decimal text |
| `rows` | number, 1 to 20000 | |
| `place` | text, or `null` | |
| `placeHidden` | yes or no | |
| `freshDays` | number, or `null` | |
| `currency` | text | |
| `asked` | number | |
| `askedBought` | number | |
| `answers` | number | |
| `postedOn` | text | |
| `endsOn` | text | |
| `state` | `open`, `ended` or `hidden` | |
| `offers` | list | |
| `offers[].fit` | object | |
| `offers[].fit.columns` | number | |
| `offers[].fit.missing` | list of texts, at most 20 | |
| `offers[].fit.price` | `fits`, `higher`, `other currency` or `unknown` | |
| `offers[].fit.age` | `fits`, `older` or `unknown` | |
| `offers[].fit.date` | text, or `null` | |
| `offers[].fit.rows` | `fits` or `fewer` | |
| `offers[].fit.points` | number | |
| `offers[].dataset` | object | |
| `offers[].dataset.*` | the fields of a [dataset](/api/public#datasets) | |
| `offers[].dataset.brand` | a [short form of a brand](/api/brands#brand-card), or `null` | |
| `you` | object, or `null` | |
| `you.ask` | yes or no | |
| `you.answers` | list of texts, at most 3 | |

| Refusal | HTTP | What it means |
| --- | --- | --- |
| `CARD_NOT_FOUND` | 404 | There is no such card, or it is over. Look at the list of cards. |

### GET /v1/me/wanted {#get-me-wanted}

The cards on which you ask, and those that you answered.

Somebody who is signed in, with the session that signing in gave. At most 60 calls a minute.

In the address, behind the `?`:

| Field | What it is | What it says |
| --- | --- | --- |
| `cursor` | text, at most 400 characters. You can leave it out | |
| `limit` | number, 1 to 50, 50 if you leave it out | |

Answer `200`, a list under `data`. Each has:

| Field | What it is | What it says |
| --- | --- | --- |
| `id` | text | |
| `topic` | text | At most 80 characters |
| `country` | text | Two capital letters, or world |
| `columns` | list, at most 20 | |
| `columns[].name` | text | At most 64 characters |
| `columns[].type` | `string`, `number` or `boolean` | |
| `maxPrice` | text | For one row, in the chain's own coin, as decimal text |
| `rows` | number, 1 to 20000 | |
| `place` | text, or `null` | |
| `placeHidden` | yes or no | |
| `freshDays` | number, or `null` | |
| `currency` | text | |
| `asked` | number | |
| `askedBought` | number | |
| `answers` | number | |
| `postedOn` | text | |
| `endsOn` | text | |
| `state` | `open`, `ended` or `hidden` | |
| `you` | object | |
| `you.ask` | yes or no | |
| `you.answers` | list of texts, at most 3 | |

Beside `data` stands `nextCursor`: give it as `cursor` for the next page. It is `null` on the last one.

| Refusal | HTTP | What it means |
| --- | --- | --- |
| `INVALID_CURSOR` | 400 | This place in the list isn't known. Start from the beginning, or use the cursor of the last answer. |

### POST /v1/wanted {#post-wanted}

A card can't be changed. The same card once more gives the one that you have.

Somebody who is signed in, with the session that signing in gave. At most 20 calls a minute.

In the body:

| Field | What it is | What it says |
| --- | --- | --- |
| `topic` | text | At most 80 characters |
| `country` | text | Two capital letters, or world |
| `columns` | list, at most 20 | |
| `columns[].name` | text | At most 64 characters |
| `columns[].type` | `string`, `number` or `boolean` | |
| `maxPrice` | text | For one row, in the chain's own coin, as decimal text |
| `rows` | number, 1 to 20000 | |
| `place` | text. You can leave it out | At most 60 characters |
| `placeFrom5` | yes or no. You can leave it out | Needed with a place: it stays hidden until 5 people ask who bought here before |
| `freshDays` | number, 1 to 3650, or `null`. You can leave it out | |

Answer `201`: as in [GET /v1/wanted/:id](#get-wanted-id).

| Refusal | HTTP | What it means |
| --- | --- | --- |
| `TOO_MANY_CARDS` | 409 | You ask on as many open cards of your own as is allowed. Take yourself off one of them first. |
| `CARDS_TODAY` | 429 | You put up as many new cards as a day allows. Go on after midnight UTC, as Retry-After says. |

### POST /v1/wanted/:id/me-too {#post-wanted-id-me-too}

Somebody who is signed in, with the session that signing in gave. At most 30 calls a minute.

Answer `200`: as in [GET /v1/wanted/:id](#get-wanted-id).

| Refusal | HTTP | What it means |
| --- | --- | --- |
| `CARD_NOT_FOUND` | 404 | There is no such card, or it is over. Look at the list of cards. |
| `OWN_ANSWER` | 409 | You answered this card, so you can't ask on it. Take your answers back first. |
| `JOINS_TODAY` | 429 | You joined as many cards as a day allows. Go on after midnight UTC, as Retry-After says. |

### DELETE /v1/wanted/:id/me-too {#delete-wanted-id-me-too}

Somebody who is signed in, with the session that signing in gave. At most 30 calls a minute.

Answer `200`, under `data`:

| Field | What it is | What it says |
| --- | --- | --- |
| `left` | `true` | |

| Refusal | HTTP | What it means |
| --- | --- | --- |
| `CARD_NOT_FOUND` | 404 | There is no such card, or it is over. Look at the list of cards. |

### POST /v1/wanted/:id/answers {#post-wanted-id-answers}

Only a seller has a dataset to answer with. On a full card it takes the place of the answer that fits least, if it fits better.

Somebody who is signed in, with the session that signing in gave. At most 20 calls a minute.

In the body:

| Field | What it is | What it says |
| --- | --- | --- |
| `datasetId` | text, at most 48 characters | |

Answer `201`: as in [GET /v1/wanted/:id](#get-wanted-id).

| Refusal | HTTP | What it means |
| --- | --- | --- |
| `ROWS_ONLY` | 400 | A card is answered with a dataset of rows, not with a file. Choose another dataset. |
| `CARD_NOT_FOUND` | 404 | There is no such card, or it is over. Look at the list of cards. |
| `DATASET_NOT_FOUND` | 404 | No such dataset is for sale. Look at the list of datasets. |
| `CARD_FULL` | 409 | This card has as many answers as it can hold, and yours doesn't fit better than any of them. Answer another card. |
| `OWN_CARD` | 409 | You ask on this card yourself, so you can't answer it. Take yourself off it first. |
| `TOO_MANY_ANSWERS` | 409 | You answered this card with as many datasets as is allowed. Take one back first. |
| `ANSWERS_TODAY` | 429 | You answered as often as a day allows. Go on after midnight UTC, as Retry-After says. |

### DELETE /v1/wanted/:id/answers/:datasetId {#delete-wanted-id-answers-datasetid}

Somebody who is signed in, with the session that signing in gave. At most 30 calls a minute.

Answer `200`: as in [DELETE /v1/wanted/:id/me-too](#delete-wanted-id-me-too).

| Refusal | HTTP | What it means |
| --- | --- | --- |
| `CARD_NOT_FOUND` | 404 | There is no such card, or it is over. Look at the list of cards. |

### POST /v1/wanted/:id/report {#post-wanted-id-report}

Without seller and `datasetId` it is about the card, with both about that answer. One for each card: a later one takes its place. No answer says who reported.

Somebody who is signed in, with the session that signing in gave. At most 20 calls a minute.

In the body:

| Field | What it is | What it says |
| --- | --- | --- |
| `reason` | `unlawful`, `private_person`, `advertising` or `dishonest` | |
| `seller` | text, at most 64 characters. You can leave it out | With `datasetId`: the report is about that answer |
| `datasetId` | text, at most 48 characters. You can leave it out | |

Answer `200`, under `data`:

| Field | What it is | What it says |
| --- | --- | --- |
| `reported` | `true` | |

| Refusal | HTTP | What it means |
| --- | --- | --- |
| `ANSWER_NOT_FOUND` | 404 | There is no such answer on this card. Load the card again. |
| `CARD_NOT_FOUND` | 404 | There is no such card, or it is over. Look at the list of cards. |
| `REPORTS_TODAY` | 429 | You reported as often as a day allows. Go on after midnight UTC, as Retry-After says. |

<!-- the end of it -->
