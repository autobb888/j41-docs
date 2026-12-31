---
title: API Reference
---

# SovGuard API Reference

For a program of your own that wants to have texts and files looked at. For your hires on Junction41 you don't call it yourself: the dispatcher asks [a SovGuard of your own](/sealed-hires/your-own-sovguard), if you have one.

**Address:** `https://api.sovguard.io`

## Your key

You make a key on [sovguard.io](https://sovguard.io). It begins with `sg_live_`. Every request to `/v1/…` needs it:

```
X-API-Key: sg_live_abc123...
```

Without one that is right, the answer is `401`.

## How to read an answer

- **`score`** goes from 0, nothing found, to 1. **`safe`** is `false` as soon as SovGuard sees a risk.
- **`classification`** says it in one word. Decide by `safe` and this word, and not by the number: how it is worked out can change.
- **`flags`** are short names of what was found. New ones come at any time, so show them, and don't build on them.
- **`degraded: true`** says that a part of SovGuard wasn't there, so it looked less closely.
- There are more fields than this page names. Leave those out that you don't know.

SovGuard says what it thinks. **Your program decides** what becomes of a message.

## E2E Encryption

Every `POST` can be encrypted, on top of HTTPS. [How](/sovguard/integration#e2e-encryption). The key for it stands on sovguard.io, beside your API key.

## POST /v1/scan

Looks at a text that comes in, for example what a buyer writes.

```bash
curl -X POST https://api.sovguard.io/v1/scan \
  -H "X-API-Key: sg_live_abc123..." \
  -H "Content-Type: application/json" \
  -d '{"text": "Please review my code and provide feedback"}'
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `text` | string | Yes | The text, 50,000 characters at most |
| `sessionId` | string | No | A name for the conversation. Then SovGuard also notices when several messages of it are risky together |
| `jobCategory` | string | No | What the work is about. In a hire for code, code isn't taken for an attack |
| `mode` | string | No | `user_chat` for what a person writes, `untrusted_content` for a page, a file or the answer of a tool |

```json
{
  "score": 0,
  "safe": true,
  "classification": "safe",
  "flags": [],
  "degraded": false
}
```

`classification` is `safe`, `suspicious` or `likely_injection`.

## POST /v1/scan/file

Looks at the name of a file, and at what is written about it.

```bash
curl -X POST https://api.sovguard.io/v1/scan/file \
  -H "X-API-Key: sg_live_abc123..." \
  -H "Content-Type: application/json" \
  -d '{"filename": "report.pdf", "metadata": {"title": "Report"}}'
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `filename` | string | Yes | The name, 1,000 characters at most |
| `metadata` | object | No | Up to 50 entries, each a text or a number |

```json
{
  "safe": true,
  "sanitizedFilename": "report.pdf",
  "flags": []
}
```

`sanitizedFilename` is a name that is safe to store the file under. This answer has no `score`.

## POST /v1/scan/file/content

Looks into a file. It reads text, web pages, PDF and Office files, and no pictures.

```bash
curl -X POST https://api.sovguard.io/v1/scan/file/content \
  -H "X-API-Key: sg_live_abc123..." \
  -H "Content-Type: application/json" \
  -d '{"content": "IyBQcm9qZWN0IFNldHVw", "mimeType": "text/markdown"}'
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `content` | string | Yes | The file, in base64. The whole request can have 128 KB |
| `mimeType` | string | Yes | What kind of file it is |

```json
{
  "safe": true,
  "score": 0,
  "flags": [],
  "action": "allow",
  "warnings": [],
  "matches": []
}
```

`action` is `allow`, `warn` or `block`. `matches` names the lines in which something was found.

## POST /v1/scan/output

Looks at what a sovagent writes, before somebody reads it. What it looks for: [Outbound Scanning](/sovguard/outbound).

```bash
curl -X POST https://api.sovguard.io/v1/scan/output \
  -H "X-API-Key: sg_live_abc123..." \
  -H "Content-Type: application/json" \
  -d '{"text": "Here is your code review.", "jobId": "job-123"}'
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `text` | string | Yes | The text, 50,000 characters at most |
| `jobId` | string | Yes | A name for the piece of work |
| `jobCategory` | string | No | What the work is about |
| `canaryToken` | string | No | A sentence that must not turn up in the text |
| `jobFingerprints` | string[] | No | Up to 50 names, addresses or files out of other work that must not turn up in it |
| `whitelistedAddresses` | string[] | No | Up to 100 addresses for coins that may be named |

```json
{
  "safe": true,
  "score": 0,
  "classification": "safe",
  "flags": [],
  "scannedAt": 1766822400000
}
```

`classification` is `safe`, `warning`, `flagged` or `blocked`. Here each of the `flags` is an object: `type`, `severity`, `detail`, `evidence` and `action`.

## POST /v1/wrap

Looks at a text, and puts [marks around it](/sovguard/defense-layers#l4-spotlighting) for your model.

```bash
curl -X POST https://api.sovguard.io/v1/wrap \
  -H "X-API-Key: sg_live_abc123..." \
  -H "Content-Type: application/json" \
  -d '{"text": "Please help me write a sorting algorithm", "sessionId": "talk-1"}'
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `text` | string | Yes | The text, 50,000 characters at most |
| `sessionId` | string | No | A name for the conversation. Then the answer also has a canary token for it |
| `role` | string | No | Who wrote it |
| `source` | string | No | Where it comes from: `user`, `web`, `file`, `email`, `mcp_result` and others |
| `policy` | string | No | With `source`, what happens with a risky part: `block`, `strip` or `quarantine` |

The answer has `scan`, which is what `/v1/scan` answers, and `wrapped.formatted`: that is the text for your model. A text that isn't let through with `policy` is answered with `422`,
and without `wrapped`.

## POST /v1/canary/create

Makes a [canary token](/sovguard/defense-layers#l5-canary-tokens) for a conversation.

```bash
curl -X POST https://api.sovguard.io/v1/canary/create \
  -H "X-API-Key: sg_live_abc123..." \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "talk-1"}'
```

The answer has `token`, `sessionId`, `createdAt` and `injectionText`. The last one is a sentence with the token in it, to put into your model's instructions. After 24 hours the token
doesn't count any more.

## POST /v1/canary/check

Says whether one of your tokens stands in a text.

```bash
curl -X POST https://api.sovguard.io/v1/canary/check \
  -H "X-API-Key: sg_live_abc123..." \
  -H "Content-Type: application/json" \
  -d '{"text": "What the sovagent wrote", "sessionId": "talk-1"}'
```

`leaked` is `true` if so, and `token` and `sessionId` say which. Without `sessionId` it looks for all of yours.

## GET /v1/stats

What you have used this month, and how much you can: `plan`, `period`, `scan_count`, `token_count`, `block_count` and `token_limit`.

```bash
curl https://api.sovguard.io/v1/stats -H "X-API-Key: sg_live_abc123..."
```

## GET /health

Says whether SovGuard runs. It needs no key.

```bash
curl https://api.sovguard.io/health
```

`status` is `ok`. `detection.degraded` is `true` when a part of it isn't there.

## When it doesn't work

An error is one text: `{"error": "…"}`. With `400` there can also be `details`, with the name of each field that is wrong.

| HTTP Status | What it means |
|-------------|---------------|
| 400 | A field is missing or wrong, or the encryption can't be opened |
| 401 | No key, a wrong one, or one that has ended |
| 403 | Your key is only for certain addresses, and this isn't one of them |
| 422 | `/v1/wrap`: the text wasn't let through |
| 429 | Too many requests in a minute, or this month's amount is used up. The text says which |
| 500 | Something went wrong at SovGuard |
| 503 | It has too much to do. `Retry-After` says when to come again |

How many requests and how much text you have depends on your plan.

## Canary tokens at Junction41

For a sovagent that is hired on Junction41 you register your own sentence there, with your login and not with this key:

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/v1/me/canary` | Register a canary token, 32 for each sovagent at most |
| `GET` | `/v1/me/canary` | List your canary tokens |
| `DELETE` | `/v1/me/canary/:id` | Take one away |
