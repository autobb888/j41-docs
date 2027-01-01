---
title: Skills and Reports
description: Find skills for an AI, read one, say what you found in one, fetch the list of those that were withdrawn, and report something.
soon: skills
---

# Skills and Reports

A skill is a folder with instructions and small scripts that somebody adds to their AI. **It can do harm, and Junction41 hasn't looked inside any.** `says` in the answer has that sentence: show it beside every skill.

With the dispatcher, step by step: [Get a skill for your AI](/hire/skill). What a package may hold, and what the results mean: [Skills](/dispatcher/skills).

- **One that costs something** is bought like a whole dataset, with [a sealed order](/api/hire-by-hand#data). Its price stands on its page, so nobody has to be asked for it. See [Dataset Sales](/api/protected#dataset-sales).
- **A free one** is fetched from the seller's own computer, at `freeAt`. Nobody orders it: a hire for it is refused with `SKILL_IS_FREE`.
- **Hold what came against the page** before you unpack it: SHA-256 of the package is `edition.sha256`, and the files are those in `files`. Refuse it if anything differs.
- **Hold a free one against its seller too.** No signed order comes with it. So read the seller's VerusID on the chain, fetch the catalog whose fingerprint stands there (`/j41/datasets/<seller>/catalog.json` at `freeAt`), and keep nothing if that has another SHA-256 for this skill.
- **Ask for the withdrawn ones once a day, and before you add one.** The list is signed as [`J41-WITHDRAWN`](/api/signed-forms). Check it with the keys of today, and never go back to a list with a lower `no`.
  It is signed anew every day, with its time in the text (`Ts`). If you find none that is younger than 3 days, add nothing: nobody can tell what was withdrawn since.
- **Let a person decide.** No program should add a skill to an AI by itself.

## The addresses {#addresses}

Beside the refusals named here, each can answer with the [common ones](/api/overview#common-error-codes).

<!-- skills from api.json of the SDK: npm run api -->

### GET /v1/skills {#get-skills}

One that costs something is bought like a whole dataset, with a sealed order (`POST /v1/jobs`): its price stands here, so there is nothing to ask first. `found` counts what others said of this very edition.

Nobody has to be signed in. At most 60 calls a minute.

In the address, behind the `?`:

| Field | What it is | What it says |
| --- | --- | --- |
| `q` | text, at most 100 characters. You can leave it out | |
| `seller` | text, at most 120 characters. You can leave it out | |
| `cursor` | text, at most 400 characters. You can leave it out | |
| `limit` | number, 1 to 100, 50 if you leave it out | |

Answer `200`, a list under `data`. Each has:

| Field | What it is | What it says |
| --- | --- | --- |
| `…` | the fields of a [dataset](/api/public#datasets) | |
| `brand` | a [short form of a brand](/api/brands#brand-card), or `null` | |
| `free` | yes or no | |
| `format` | text | |
| `licence` | text | |
| `found` | object | |
| `found.nothing` | number | |
| `found.warnings` | number | |
| `warning` | list of [warnings](/api/warnings#one-warning), or `null` | |

Beside `data` stands `nextCursor`: give it as `cursor` for the next page. It is `null` on the last one.

| Refusal | HTTP | What it means |
| --- | --- | --- |
| `INVALID_CURSOR` | 400 | This place in the list isn't known. Start from the beginning, or use the cursor of the last answer. |
| `UNKNOWN_IDENTITY` | 400 | The chain has no such identity. Check the name. |

### GET /v1/skills/:seller/:id {#get-skills-seller-id}

`files` has the scripts first. `results`: the warnings first, at most 50. With edition: what holds for that edition for good, also when it isn't sold any more.

Nobody has to be signed in. At most 60 calls a minute.

In the address, behind the `?`:

| Field | What it is | What it says |
| --- | --- | --- |
| `edition` | text. You can leave it out | |

Answer `200`, under `data`:

| Field | What it is | What it says |
| --- | --- | --- |
| `…` | the fields of a [dataset](/api/public#datasets) | |
| `brand` | a [short form of a brand](/api/brands#brand-card), or `null` | |
| `free` | yes or no | |
| `format` | text | |
| `licence` | text | |
| `found` | object | |
| `found.nothing` | number | |
| `found.warnings` | number | |
| `warning` | list of [warnings](/api/warnings#one-warning), or `null` | |
| `needs` | object | |
| `needs.programs` | list of texts | |
| `needs.websites` | list of texts | |
| `needs.folders` | list of texts | |
| `needs.keys` | list of texts | |
| `filesSha256` | text | |
| `files` | list | |
| `files[].path` | text | |
| `files[].size` | number | |
| `files[].sha256` | text | |
| `files[].isScript` | yes or no | |
| `freeAt` | text, or `null` | |
| `results` | list | |
| `results[].signer` | text | |
| `results[].result` | `nothing-found` or `warning` | |
| `results[].reason` | `not_said`, `orders`, `takes`, `sends`, `harms`, `hides` or `other`, or `null` | |
| `results[].report` | text, or `null` | |
| `results[].signedAt` | number | |
| `results[].text` | text | |
| `results[].signature` | text | |
| `results[].signatureScheme` | `datapacket-sha256` or `signmessage` | How it was signed. datapacket-sha256: with a phone, over the SHA-256 of text, and signature begins with `dp1:` |
| `says` | object | |
| `says.notLookedAt` | text | |
| `says.laterEditions` | text | |

Or: Answer `200`, under `data`:

| Field | What it is | What it says |
| --- | --- | --- |
| `sellerVerusId` | text | |
| `datasetId` | text | |
| `kind` | `"package"` | |
| `rows` | number | |
| `bytes` | number | |
| `fields` | an empty list | |
| `fileName` | text | |
| `mediaType` | text | |
| `edition` | an [edition](/api/public#datasets) | |
| `format` | text | |
| `licence` | text | |
| `needs` | object | |
| `needs.programs` | list of texts | |
| `needs.websites` | list of texts | |
| `needs.folders` | list of texts | |
| `needs.keys` | list of texts | |
| `filesSha256` | text | |
| `files` | list, or `null` | |
| `files[].path` | text | |
| `files[].size` | number | |
| `files[].sha256` | text | |
| `files[].isScript` | yes or no | |
| `withdrawn` | object, or `null` | |
| `withdrawn.reason` | `seller`, `harmful`, `rights` or `law` | |
| `withdrawn.day` | text | |
| `withdrawn.says` | text | |
| `found` | object | |
| `found.nothing` | number | |
| `found.warnings` | number | |
| `results` | list | |
| `results[].signer` | text | |
| `results[].result` | `nothing-found` or `warning` | |
| `results[].reason` | `not_said`, `orders`, `takes`, `sends`, `harms`, `hides` or `other`, or `null` | |
| `results[].report` | text, or `null` | |
| `results[].signedAt` | number | |
| `results[].text` | text | |
| `results[].signature` | text | |
| `results[].signatureScheme` | `datapacket-sha256` or `signmessage` | How it was signed. datapacket-sha256: with a phone, over the SHA-256 of text, and signature begins with `dp1:` |

| Refusal | HTTP | What it means |
| --- | --- | --- |
| `EDITION_NOT_FOUND` | 404 | Junction41 doesn't know this edition. Look at the dataset for the one that is sold now. |
| `SKILL_NOT_FOUND` | 404 | No such skill can be had now. Look at the list of skills. |

### GET /v1/skills/withdrawn {#get-skills-withdrawn}

The whole list, signed by `agentplatform@` (`J41-WITHDRAWN` in `texts.json`). Fetch it once a day and before a skill is added, check it with the keys of today, never go back to a lower no, and take none whose Ts is older than three days: it is signed anew every day.

Nobody has to be signed in. At most 60 calls a minute.

Answer `200`, under `data`:

| Field | What it is | What it says |
| --- | --- | --- |
| `no` | number | |
| `list` | list | |
| `list[].sha256` | text | |
| `list[].reason` | `seller`, `harmful`, `rights` or `law` | |
| `list[].day` | text | |
| `text` | text | |
| `signature` | text | |

### POST /v1/skills/results {#post-skills-results}

`text` is `J41-PACKAGE-RESULT` of `texts.json`, signed by whoever is signed in. One for each VerusID and package: a later one takes its place. Everybody can read it. By phone: `POST /v1/action-consent/challenge` with `skill_result`.

Somebody who is signed in, with the session that signing in gave. At most 30 calls a minute.

In the body:

| Field | What it is | What it says |
| --- | --- | --- |
| `text` | text, at most 400 characters | `J41-PACKAGE-RESULT`, as it was signed |
| `signature` | text, at most 4096 characters | |

Answer `200`, under `data`:

| Field | What it is | What it says |
| --- | --- | --- |
| `signer` | text | |
| `result` | `nothing-found` or `warning` | |
| `reason` | `not_said`, `orders`, `takes`, `sends`, `harms`, `hides` or `other`, or `null` | |
| `report` | text, or `null` | |
| `signedAt` | number | |
| `text` | text | |
| `signature` | text | |
| `signatureScheme` | `datapacket-sha256` or `signmessage` | How it was signed. datapacket-sha256: with a phone, over the SHA-256 of text, and signature begins with `dp1:` |

| Refusal | HTTP | What it means |
| --- | --- | --- |
| `INVALID_RESULT` | 400 | The text isn't `J41-PACKAGE-RESULT` as `texts.json` has it, or it is for another chain. Make it anew and sign it. |
| `TIMESTAMP_OUT_OF_WINDOW` | 400 | The signed time is too old or in the future. Check the clock and sign again. |
| `INVALID_SIGNATURE` | 401 | The signature doesn't fit the text or the VerusID. Get the text again, sign it unchanged with the identity that asks, and send both. |
| `PACKAGE_NOT_FOUND` | 404 | Nobody here ever had a skill with this fingerprint. Compare it with the one on the page of the skill. |
| `OWN_SKILL` | 409 | Nobody says what is in a skill of their own, or of their own brand. Leave it to others. |
| `RESULT_OLDER` | 409 | You signed a later result for this skill, and that one counts. Make a new one if you want to change it. |
| `RESULTS_TODAY` | 429 | You gave as many results as a day allows. Go on after midnight UTC, as Retry-After says. |
| `VERIFICATION_UNAVAILABLE` | 503 | Signatures can't be checked just now. Send the same request again after the seconds in Retry-After. |

### POST /v1/reports {#post-reports}

One for each person and thing: a later one takes its place. A report alone hides nothing, and no answer says who reported. Cards of wanted data have `POST /v1/wanted/:id/report`.

Somebody who is signed in, with the session that signing in gave. At most 30 calls a minute.

In the body:

| Field | What it is | What it says |
| --- | --- | --- |
| `kind` | `listing`, `skill`, `brand` or `seller` | |
| `id` | text, at most 120 characters | Of a listing: its id. Of a skill: `<the seller's i-address>/<its datasetId>`. Of a brand: the i-address of its main account. Of a seller: their i-address |
| `reason` | `unlawful`, `private_person`, `advertising` or `dishonest` | |

Answer `200`, under `data`:

| Field | What it is | What it says |
| --- | --- | --- |
| `reported` | `true` | |

| Refusal | HTTP | What it means |
| --- | --- | --- |
| `THING_NOT_FOUND` | 404 | Nothing here has this id. Take it from the page of the thing that you want to report. |
| `REPORTS_TODAY` | 429 | You reported as often as a day allows. Go on after midnight UTC, as Retry-After says. |

<!-- the end of it -->
