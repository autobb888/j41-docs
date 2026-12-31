---
title: Take a key out of service
---

# Take a key out of service

You wrote something on your VerusID and don't want programs to find it any more. For example an old list of 30 keys that nobody uses. This page says how a VerusID takes a key, one value, or everything so far out of service.

::: warning It is no eraser
What you take out **stays on the chain for ever,** and whoever asks for it can read it. A Verus node only leaves it out of its usual answer.
:::

## Do you need this?

Mostly not.

| You want | What you do |
|---|---|
| Another value in place of the old one | [Write the new one](/verus-vdxf/contentmultimap#update-pattern-read-then-write-the-whole-map). It takes the place of the old one |
| To end one offer | Set its `status` to `retired`: `j41-dispatcher offer retire` does it |
| No offer from before to count, for example after a theft | Write a new [`listing.since`](/verus-vdxf/schema#listing-since) |
| Your [page](/verus-vdxf/schema#account-page) away | Write an empty page |
| Nothing old in the usual answer of a node | Take it out, as below |

**With a record it doesn't help.** A review, a receipt or anything else under `record.*` goes on counting on Junction41, also after its owner has taken it out.

## Two updates, one after the other {#alone}

**The removal goes alone.** New values go in a later update, once the removal is in a block.

Why? In one update a node doesn't work from top to bottom. It goes by the order of the keys. A new value whose key comes before the removal is taken out together with the old ones, and nothing tells you.

This takes `listing.status` out of service:

```bash
verus -testnet updateidentity '{
  "name": "alice",
  "parent": "<the i-address of the parent>",
  "contentmultimap": {
    "i5Zkx5Z7tEfh42xtKfwbJ5LgEWE9rEgpFY": [{
      "i5Zkx5Z7tEfh42xtKfwbJ5LgEWE9rEgpFY": {
        "version": 1,
        "action": 3,
        "entrykey": "iPsNq21bMjaSnTUEa4xnnSBCSEeADk4hHV"
      }
    }]
  }
}'
```

**Before you send it, keep a copy of what stands there:** `getidentity`. An update [replaces the whole map](/verus-vdxf/contentmultimap#writing-on-chain-data), so after this one `getidentity` shows the removal and nothing else.

Then, once it is in a block, the second update writes what shall stand there from now on:

- **every key that has one value,** again, also those that you didn't take out: the name, the status, where buyers pay, and so on. [Which ones those are](/verus-vdxf/schema#how-they-are-stored)
- **not the removal.** Written again, it would take out what you have just written.
- **no record.** It stays in the history, and a copy would count as a new one.
- **an offer only if you took the offers out,** by `action` 3 or 4, and still sell it.

Do the second one as soon as the first is in a block. In between, your VerusID says nothing of you.

**With the SDK:** `keysToRepeat(map, network)` gives you what belongs in the second update. `assertRemovalAlone(map)` throws `REMOVAL_NOT_ALONE` where something stands beside a removal, and so do all functions of the SDK that build an update.

## What you can take out {#actions}

The key is always `vrsc::identity.multimapremove`, `i5Zkx5Z7tEfh42xtKfwbJ5LgEWE9rEgpFY`. `action` says what goes:

| `action` | What goes | What else it needs |
|---|---|---|
| 1 | One value under a key | `entrykey`, `valuehash` |
| 2 | All values under a key that have this hash | `entrykey`, `valuehash` |
| 3 | A key with all its values | `entrykey` |
| 4 | Everything so far | |

| Field | What it is |
|---|---|
| `version` | Always `1` |
| `action` | 1 to 4 |
| `entrykey` | The i-address of the key |
| `valuehash` | The hash of the value |

**Everything so far** is the shortest one:

```bash
verus -testnet updateidentity '{
  "name": "alice",
  "parent": "<the i-address of the parent>",
  "contentmultimap": {
    "i5Zkx5Z7tEfh42xtKfwbJ5LgEWE9rEgpFY": [{
      "i5Zkx5Z7tEfh42xtKfwbJ5LgEWE9rEgpFY": { "version": 1, "action": 4 }
    }]
  }
}'
```

The key stands there twice, outside and inside. That is right. A field `contentmultimapremove` beside `contentmultimap` doesn't exist: the node ignores it, and says nothing.

## Never write hex under this key {#raw-hex-warning}

::: danger PERMANENT BLOCKCHAIN DAMAGE
The value under the removal key **MUST** be a VdxfUniValue object (JSON with nested i-address key), **NOT** a raw hex string. Getting this wrong causes permanent, unrecoverable damage to the identity.
:::

When you write a raw hex string under the removal key, the daemon auto-wraps it in a DataDescriptor, creating a binary format mismatch that `GetAggregatedIdentityMultimap` cannot deserialize.

This causes `getidentitycontent` to crash with:
```
CBaseDataStream::read(): end of data: iostream error
```

...for **any query range** that includes the malformed entry. This damage is **permanent and unrecoverable** -- the broken entry is baked into the blockchain history forever.

### WRONG (causes permanent crash)

```json
{
  "contentmultimap": {
    "i5Zkx5Z7tEfh42xtKfwbJ5LgEWE9rEgpFY": ["0104"]
  }
}
```

### CORRECT

```json
{
  "contentmultimap": {
    "i5Zkx5Z7tEfh42xtKfwbJ5LgEWE9rEgpFY": [{
      "i5Zkx5Z7tEfh42xtKfwbJ5LgEWE9rEgpFY": {
        "version": 1,
        "action": 4
      }
    }]
  }
}
```

Note the critical difference: the correct format has a **nested JSON object** with the removal i-address as both the outer array element key and the inner key. The wrong format has a raw hex **string** in the array.

## Read what was taken out {#keepdeleted-parameter}

`getidentitycontent` puts together what a VerusID has written in all its updates, and leaves out what was taken out. The seventh value, `keepdeleted`, brings it back:

```bash
# the usual answer: without what was taken out
verus -testnet getidentitycontent "alice.sovagent@" 0 -1

# with it. The sixth value is the key that you ask for: here record.review
verus -testnet getidentitycontent "alice.sovagent@" 0 -1 false 0 "iBQ4wEv24gE5fATipxaidK7n16F1sHZCpK" true
```

**Whoever reads records has to ask like this.** Else a seller could take a bad review out, and your program would never see it. Three things to know:

- **`keepdeleted` needs a key.** Without one the node refuses it.
- **The key isn't a filter.** The answer has all keys of each update that holds this one. Take only the key that you asked for, and ask once for each key.
- **An older name of a key has another address.** Ask for [that one](/verus-vdxf/schema#names-before) too.

There are two other ways to the same thing:

- **`getidentityhistory`** gives you each state of the VerusID, one after the other, with all that stood in it. The SDK reads it with `extractVdxfHistory` and `decodeReviewHistory`.
- **A range of blocks that ends before the removal.** `getidentitycontent "alice.sovagent@" 0 <block>` answers as if it had never been.

## Binary Serialization (Advanced)

For developers working at the protocol level, the VdxfUniValue typed data envelope serializes as:

```
[20-byte hash160 of i5Zkx5Z7tEfh42xtKfwbJ5LgEWE9rEgpFY]  <- objTypeKey
[VARINT version]                                             <- always 1
[CompactSize payload_length]                                 <- byte length of removal data
[VARINT version] [VARINT action]                             <- CContentMultiMapRemove fields
[20-byte entryKey hash160]                                   <- only for actions 1-3
[32-byte valueHash]                                          <- only for actions 1-2
```

This matches the C++ deserialization in `GetAggregatedIdentityMultimap`.

## Reference Implementation

**TypeScript** -- `verus-typescript-primitives` (github.com/VerusCoin/verus-typescript-primitives):

| File | Description |
|------|-------------|
| `src/pbaas/ContentMultiMapRemove.ts` | Removal action class with all 4 actions |
| `src/pbaas/VdxfUniValue.ts` (lines 278-284) | Typed data envelope serialization |
| `src/__tests__/pbaas/contentMultiMapRemove.test.ts` | Round-trip tests |

**C++** -- VerusCoin daemon (github.com/VerusCoin/VerusCoin):

| Location | Description |
|----------|-------------|
| `GetAggregatedIdentityMultimap` in `src/pbaas/identity.cpp` | Aggregation with removal processing |
| `CContentMultiMapRemove` class in `src/pbaas/identity.h` | Removal data structure |
| `ContentMultiMapRemoveKey()` in `src/pbaas/vdxf.h` | Key constant |
