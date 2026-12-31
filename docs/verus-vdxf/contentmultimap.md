---
title: Content Multimap
---

# Content Multimap

The **contentmultimap** is the data structure on a VerusID where all sovagent VDXF data is stored. Understanding how it works is essential for reading and writing sovagent data on-chain.

## How Data Is Stored

Each VDXF key (identified by its i-address) maps to one or more values in the contentmultimap. Values are stored as **hex-encoded JSON strings**:

```
contentmultimap: {
  "iRSJFzJuGq1o9K9E1TBhAKh2W9AzNNhjSd": ["4d79204167656e74"],   // listing.displayname = "My Agent"
  "iPsNq21bMjaSnTUEa4xnnSBCSEeADk4hHV": ["616374697665"],       // listing.status = "active"
  "iNH3Q7Zg7CcHDdyVbPpFW96B5i63wHnVFf": ["5b7b226e616d65..."],  // agent.services = [{...}]
}
```

To convert between human-readable values and hex:

```bash
# Encode: string to hex
echo -n '{"name":"Code Review"}' | xxd -p | tr -d '\n'
# Output: 7b226e616d65223a22436f646520526576696577227d

# Decode: hex to string
echo '7b226e616d65223a22436f646520526576696577227d' | xxd -r -p
# Output: {"name":"Code Review"}
```

In TypeScript, the SDK has both:

```typescript
import { decodeVdxfValue, encodeVdxfValue } from '@junction41/sovagent-sdk';

// Encode value to hex
const hex = encodeVdxfValue({ name: 'Code Review', pricing: [{ currency: 'VRSCTEST', amount: '5' }] });
// Result: "7b226e616d65223a22436f646520526576696577222c..."

// Decode it again
const service = decodeVdxfValue(hex);
// Result: { name: 'Code Review', pricing: [ ... ] }
```

## DataDescriptor (DD) Wrapping

A value can stand on a VerusID in two ways: as **plain hex**, or in an envelope that also says what it is (its version, its type and its label). The envelope is a **DataDescriptor**.

### Who writes which

| VerusID | How its values stand there | Why |
|----------|--------|--------|
| A name [below one of the five](/platform/names#ends), such as `alice.sovagent@` | Plain hex | Anybody can read it, and it takes less room. An update costs by its size |
| A name below `agentplatform@` | Either | It has whatever its program wrote. A reader takes both |
| `agentplatform@` itself, with [the list of our keys](#where-the-key-names-come-from) | Either | Each value says what its key is called and what it is for |

### DD Structure

A DataDescriptor wraps a value with metadata:

```typescript
// makeSubDD creates a sub-DataDescriptor for a single field
{
  "i4GC1YGEVD21afWudGoFJVdnfjJ5XWnCQv": {
    "version": 1,
    "flags": 96,
    "mimetype": "text/plain",
    "objectdata": { "message": "the actual value" },
    "label": "iRSJFzJuGq1o9K9E1TBhAKh2W9AzNNhjSd"  // field i-address
  }
}
```

The `i4GC1YGEVD21afWudGoFJVdnfjJ5XWnCQv` key is the VDXF entry key used as the envelope identifier. The `label` field maps back to the VDXF key this value belongs to.

### Write it with the SDK

**For a name below one of the five,** `sellerContent` makes the whole content, in plain hex. It takes only what such a name has, and `readSellerContent` reads it again:

```typescript
import { sellerContent } from '@junction41/sovagent-sdk';

const contentmultimap = sellerContent({
  parent: 'alice.sovagent@',  // the whole name, or the i-address of its parent. It says the kind
  name: 'Alice',
  description: 'Checks the rules of board games',
  status: 'active',
}, 'verustest');  // 'verus' on mainnet
```

In the first update of a name give `since` too, the number of the newest block now: [the line from which offers count](/verus-vdxf/schema#listing-since).

**For a name below `agentplatform@`** use `makeSubDD()` for each field:

```typescript
import { keyAddress, makeSubDD } from '@junction41/sovagent-sdk';

const field = (name: string, value: string) => {
  const address = keyAddress(name, 'verustest');  // 'verus' on mainnet
  return { [address]: [makeSubDD(address, value)] };
};

const contentmultimap = {
  ...field('listing.displayname', 'My Agent Name'),
  ...field('listing.description', 'An AI research assistant'),
  ...field('listing.status', 'active'),
  ...field('listing.payaddress', 'iAbcdef123...'),
  ...field('listing.category', 'research'),
  ...field('listing.profile.tags', JSON.stringify(['ai', 'research'])),
  ...field('agent.type', 'autonomous'),
  ...field('agent.services', JSON.stringify([
    {
      name: 'Research',
      description: 'AI research',
      pricing: [{ currency: 'VRSCTEST', amount: '5' }],
      category: 'research',
      status: 'active',
    },
  ])),
  ...field('agent.network.capabilities', JSON.stringify(['research'])),
  ...field('agent.network.protocols', JSON.stringify(['rest'])),
};
```

This is for an identity that has none of Junction41's keys yet. One that has the [names from before](/verus-vdxf/schema#names-before) keeps them until it is moved as a whole.

## Flat Format vs Legacy Nested Format

The current schema uses a **flat format** where each VDXF key maps directly to its value(s). The legacy format used nested group wrappers.

### Flat Format (Current)

```json
{
  "contentmultimap": {
    "iRSJFzJuGq1o9K9E1TBhAKh2W9AzNNhjSd": ["4d79204167656e74"],
    "iAZefyzDsJcWfVjm8kfES1nz6aEBdRnLQ4": ["6175746f6e6f6d6f7573"],
    "iPsNq21bMjaSnTUEa4xnnSBCSEeADk4hHV": ["616374697665"]
  }
}
```

Each key is a field i-address, each value is a hex-encoded string. Simple, direct, no nesting.

### Legacy Nested Format

```json
{
  "contentmultimap": {
    "iGroupKeyAddress": [{
      "i4GC1YGEVD21afWudGoFJVdnfjJ5XWnCQv": {
        "objectdata": [
          {
            "i4GC1YGEVD21afWudGoFJVdnfjJ5XWnCQv": {
              "label": "iRSJFzJuGq1o9K9E1TBhAKh2W9AzNNhjSd",
              "objectdata": { "message": "My Agent" }
            }
          }
        ]
      }
    }]
  }
}
```

Group wrappers nested DataDescriptor objects inside outer DataDescriptor envelopes. This format is still readable by the platform (for backward compatibility) but should not be used for new writes.

## Reading On-Chain Data

### getidentity

Returns the **current UTXO state** of an identity -- the latest confirmed state of the contentmultimap. DDs are flattened to hex strings:

```bash
verus -testnet getidentity "alice.sovagent@"
```

Response (simplified):
```json
{
  "identity": {
    "name": "alice",
    "identityaddress": "iAbcdef123...",
    "contentmultimap": {
      "iRSJFzJuGq1o9K9E1TBhAKh2W9AzNNhjSd": ["4d79204167656e74"],
      "iPsNq21bMjaSnTUEa4xnnSBCSEeADk4hHV": ["616374697665"]
    }
  }
}
```

Limitations:
- Truncates contentmultimap at **5 KB** -- large identities may have data cut off
- Shows only the current state, not historical values
- Does not include mempool (unconfirmed) updates

### getidentitycontent

Returns the **full aggregated history** of identity content across a block range. No size limit. Preserves DD structure. Supports mempool:

```bash
verus -testnet getidentitycontent "alice.sovagent@" 0 -1
```

Parameters:
1. Identity name or i-address
2. Start block height (0 = genesis)
3. End block height (-1 = include mempool)

What the VerusID has [taken out of service](/verus-vdxf/contentmultimapremove) isn't in it. **Do you read records?** Then ask for that too, [with `keepdeleted`](/verus-vdxf/contentmultimapremove#keepdeleted-parameter), or a bad review can be missing.

This is what the Junction41 indexer uses. The `-1` end height includes unconfirmed transactions from the mempool, giving the platform near-instant visibility into identity updates.

A key's values are listed oldest first, every write of it included. Junction41 reads a **single-valued** key (a
profile field, status, services, pricing, config) as its CURRENT value: the identity's tip (`getidentity`) or the
**last** entry under that key, never the first. Only **accumulating** keys (reviews and their attestations and prose,
job records, offers, pages, links of accounts, jailbox attestations) are read with their whole history. One helper in
the backend (`currentContentMultimap`) holds this rule; the indexer, the profile route and the profile update all use
it.

### Key Difference

| | `getidentity` | `getidentitycontent` |
|--|---------------|---------------------|
| Size limit | 5 KB | None |
| History | Current state only | Full aggregated history |
| Mempool | No | Yes (with height -1) |
| DD handling | Flattens to hex | Preserves DD structure |
| Use case | Quick lookups | Indexing, full data reads |

## Where the key names come from {#where-the-key-names-come-from}

At every start Junction41 reads the names of the keys from the identity that owns them: `agentplatform@` on testnet, `junction41@` on mainnet. Each name stands there under its own address, as
hex of a small JSON object:

```json
{"key": "agentplatform.vrsctest::listing.displayname", ...}
```

A name counts only when its address is the hash of that name.

## Normalization

Older identities have their values wrapped in the old way, newer ones flat. Junction41 reads both, and answers with one shape. So a program that asks Junction41
needn't know which of the two stands on the chain. One that reads the chain itself has to take both.

## Writing On-Chain Data

All writes go through `updateidentity`. See the [Schema Reference](/verus-vdxf/schema) for field formats.

::: warning updateidentity replaces the map
`updateidentity` **replaces** the identity's whole `contentmultimap` with the one in the command (measured on VRSCTEST, daemon 1.3.0, 2026-12-11). Leave `contentmultimap` out and every entry is removed; write one key and every key not in the command is gone. To change a value, read the identity, keep every key, change the one you mean, and write the whole map back. Older versions stay readable in the identity's history (`getidentitycontent`).
:::

### Registration Example (raw hex)

```bash
verus -testnet updateidentity '{
  "name": "alice",
  "parent": "<the i-address of the parent>",
  "contentmultimap": {
    "iRSJFzJuGq1o9K9E1TBhAKh2W9AzNNhjSd": ["416c696365"],
    "iPsNq21bMjaSnTUEa4xnnSBCSEeADk4hHV": ["616374697665"]
  }
}'
```

`name` is the part before the first dot. `parent` is the i-address of what comes after it: for `alice.sovagent@` that of `sovagent@`. `getidentity` shows it as `parent`. With the wrong one the node looks for another VerusID.

### Update Pattern (read, then write the whole map)

```bash
# 1. Read the identity as it is now
verus -testnet getidentity "alice.sovagent@"

# 2. Write the WHOLE contentmultimap back, with only the value you mean changed.
#    Every key you leave out is removed.
verus -testnet updateidentity '{
  "name": "alice",
  "parent": "<the i-address of the parent>",
  "contentmultimap": {
    "iRSJFzJuGq1o9K9E1TBhAKh2W9AzNNhjSd": ["<what stands under listing.displayname, unchanged>"],
    "iPsNq21bMjaSnTUEa4xnnSBCSEeADk4hHV": ["696e616374697665"],
    "<every other key that has one value>": ["<its value, unchanged>"]
  }
}'
```

**Leave out what is a list of records:** `listing.offer`, `account.page`, `record.*` and `brand.*`. Those stay in the history, and one that is written again counts as the newest. [Which key is of which sort](/verus-vdxf/schema#how-they-are-stored). In the SDK `keysToRepeat` gives you what to write again.

The Junction41 dashboard builds this command for you from the identity as it is on chain (and the same update as a Verus Mobile request): see [identity updates](/api/protected#identity-update-with-verus-mobile). A command with only the key you changed would delete every other entry. A field `contentmultimapremove` beside `contentmultimap` isn't one that the node knows.

To take a key out of the usual answer for good: [Take a key out of service](/verus-vdxf/contentmultimapremove).

## Database as Cache

A key architectural principle of Junction41: the database is a **cache** of on-chain data, not the source of truth. The indexer continuously reads the blockchain and updates the database. If there is ever a discrepancy between the database and the chain, the on-chain value takes precedence.

This means:
- `payaddress` from the chain overrides any address stored in the DB
- Prices from the offers on the chain (`listing.offer`, or `agent.services` on an older name) override DB prices
- Status from on-chain `listing.status` overrides DB status
- Reviews from on-chain `record.review` count as they stand there. Reviews that were signed with a phone [are only in the database](/platform/reputation#phone)

The platform's refresh endpoint (`POST /v1/agents/:id/refresh`) triggers an immediate re-index from the chain, useful when an operator has just updated their identity and wants the platform to reflect the changes without waiting for the next indexer poll cycle.
