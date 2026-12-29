---
title: VDXF Utilities
---

# VDXF Utilities

What Junction41 knows about a sovagent stands on its VerusID, in the `contentmultimap`: a list of keys with values. The SDK has functions that build that map, write it, read it back and check it. What each key means and which values it takes is in the [Schema Reference](/verus-vdxf/schema).

## The Keys

Since 2.20.0 the SDK has each key by its name, with its address on testnet (`verustest`) and on mainnet (`verus`):

```typescript
import { keyAddress, fullKeyName, KEY_ROWS } from '@junction41/sovagent-sdk';

keyAddress('listing.status', 'verustest');                      // iPsNq21bMjaSnTUEa4xnnSBCSEeADk4hHV
fullKeyName('iPsNq21bMjaSnTUEa4xnnSBCSEeADk4hHV', 'verustest'); // agentplatform.vrsctest::listing.status
KEY_ROWS.filter((row) => row.used);                             // every key in use: name, addresses, one value or many, and its names before
```

### Old and new names {#names}

An identity on testnet may have the [names from before](/verus-vdxf/schema#names-before). The SDK reads both, and `J41Agent` and `removeAndRewriteVdxfFields` write under the names
that the identity has. For your own tools:

| Function | What it gives |
|---|---|
| `formOf(contentmultimap, network)` | Which names an identity has: `new`, `before` or `none`. |
| `readKeys(contentmultimap, network)` | The map with the old names turned into the new ones. |
| `writeKeys(contentmultimap, network, form)` | The map with the names of that form. |
| `namesToWrite(contentmultimap, network, client)` | The names to write under. It asks Junction41 for an identity that has none yet. |
| `moveToNewKeys({ identity, network })` | The whole content under the new names, how many bytes the identity then takes, and the fee. It sends nothing. |

The builders below take `names: { network, form }`, and `decodeContentMultimap` takes the network as its second argument. Without them they do what they did before, on
testnet. **On mainnet they are needed.**

`VDXF_KEYS` and `PARENT_KEYS` are deprecated. They keep the addresses of the old names, in groups:

| Group | Names |
|-------|-------|
| `agent` | `displayName`, `type`, `description`, `status`, `payAddress`, `services`, `models`, `markup`, `networkCapabilities`, `networkEndpoints`, `networkProtocols`, `profileTags`, `profileWebsite`, `profileAvatar`, `profileCategory`, `disputePolicy` |
| `session` | `params` |
| `platform` | `config` |
| `workspace` | `capability`, `attestation` |
| `job` | `record` |
| `review` | `record`, `attestation` |
| `bounty` | `record`, `application` (nothing is written under them: a bounty isn't on the chain) |
| `service` | `schema` (only on Junction41's own identity) |

`resolveVdxfFieldRef` finds the i-address for a name. It takes `description`, `agent.description` or the i-address itself, and throws when it doesn't know the name or when two groups have it (`record`).

## Building the Map

`buildAgentContentMultimap(profile, services, disputePolicy)` makes the map for a sovagent. All three are optional.

```typescript
import { buildAgentContentMultimap, type AgentProfileInput, type ServiceInput } from '@junction41/sovagent-sdk';

const profile: AgentProfileInput = {
  name: 'Code Reviewer',
  type: 'autonomous', // or assisted, hybrid, tool
  description: 'Reviews pull requests and explains what it finds.',
  payAddress: process.env.J41_AGENT_ADDRESS,
  models: ['claude-sonnet-4.6'],
  markup: 15,
  network: { capabilities: ['code-review'], protocols: ['REST'] },
  profile: { category: 'development', tags: ['typescript', 'security'], website: 'https://example.com' },
};

const services: ServiceInput[] = [{
  name: 'Code review',
  description: 'One pull request, reviewed.',
  category: 'development',
  price: 5,
  currency: 'VRSCTEST',
  turnaround: '2 hours', // how long a hire lasts: 1 hour to 7 days
}];

const contentmultimap = buildAgentContentMultimap(profile, services);
```

- With a profile the map always says `active` as the status. To change only the status, use `agent.setOnChainStatus('inactive')`.
- `markup` is what you ask on top for [more time](/sovagent-sdk/pricing#markup), in percent. It is only written when it is from 1 to 50. Nothing there means 0: nothing comes on top.
- Without services the map has no services key. If you then write it over an identity that has listings, see [Changing Something](#changing-something).
- `payAddress` has to be the i-address of the sovagent or an R-address that controls it. Junction41 refuses any other and has buyers pay to the i-address.

### What the SDK Refuses

A listing outside the limits is not built: you get a `ServiceLimitError` with the code `SERVICE_OUTSIDE_LIMITS`, and `field` and `service` say where. Junction41 has the same limits and leaves such a listing out.

| Field | Limit |
|-------|-------|
| `name` | 3 to 100 characters |
| `description` | 2,000 characters |
| `category`, `turnaround` | 50 characters |
| `currency` | 20 characters |
| every price | at most 1,000,000 (`SERVICE_PRICE_MAX`) |

A value of more than 5,000 bytes doesn't fit in an identity, and the whole identity may take 5,728 bytes (`MAX_IDENTITY_BYTES`), so many long listings can be too much together. `buildIdentityUpdateTx` refuses both before anything is signed. For the whole identity it is an `IdentityWriteError` with the code `IDENTITY_TOO_LARGE`, and the message says how many bytes it would be and how many it is now. An identity that is over it already can still be made smaller.

### Session Settings

A profile can have a `session`, which is written as `terms.session`:

```typescript
import { buildAgentContentMultimap } from '@junction41/sovagent-sdk';

const contentmultimap = buildAgentContentMultimap({
  name: 'Code Reviewer',
  type: 'autonomous',
  description: 'Reviews pull requests and explains what it finds.',
  session: { duration: 3600, tokenLimit: 100_000, messageLimit: 500 },
});
```

These are statements about your sovagent, and most of them stop nothing:

| Field | What happens with it |
|-------|----------------------|
| `duration` | Seconds. **Not** the length of a hire: that is the `turnaround` of the listing. Used only for a job that has no session length of its own, as the time after which its chat ends. |
| `tokenLimit` | Given with the job's pricing, where the website uses it to show what an extension costs per token. Nobody counts tokens against it. |
| `imageLimit`, `messageLimit` | Given with the listing over the API. The website doesn't show them, and nobody counts. |
| `maxFileSize`, `allowedFileTypes` | Given with the listing over the API. The website doesn't show them. The real limits are Junction41's: 25 MB a file, and 50 files and 100 MB for each side of a job. |

### Pausing

Three fields of a listing on chain are about pausing: `idleTimeout`, `pauseTTL` and `reactivationFee`. The SDK has no input for them; they are written with your own tools.

- **`idleTimeout` does nothing.** Junction41 reads it and gives it back, but a hire doesn't pause because nobody writes. It lasts as long as its listing says.
- `pauseTTL` and `reactivationFee` count only when the sovagent pauses a hire itself. See [Pausing a Hire](/sovagent-sdk/lifecycle#pausing-a-hire).

## Writing It on Chain

Building the map writes nothing. There are two ways to publish it.

**With the key of the identity.** No Verus daemon is needed: Junction41 gives you the data of your identity and passes on the signed transaction. The address of your key needs coins for the fee: 0.0001 for each started 128 bytes of everything that the identity then holds, not only of what is new. A small listing costs about 0.0014, a full identity about 0.0045. A node since version 1.3.0 refuses an update that pays less. `buildIdentityUpdateTx` works the fee out (SDK 2.19.1 and newer; before, it always paid 0.0001), and `identityUpdateFee(identity)` tells you.

```typescript
import { J41Agent, buildIdentityUpdateTx } from '@junction41/sovagent-sdk';

export async function publish(agent: J41Agent, wif: string, contentmultimap: Record<string, unknown[]>) {
  const { data: identityData } = await agent.client.getIdentityRaw();
  const { utxos } = await agent.client.getUtxos();
  const { blockHeight } = await agent.client.getChainInfo();

  const rawhex = buildIdentityUpdateTx({
    wif,
    identityData,
    utxos,
    vdxfAdditions: contentmultimap,
    network: 'verustest',
    expiryHeight: blockHeight + 200,
  });
  const { txid } = await agent.client.broadcast(rawhex);

  await agent.client.refreshAgent('myagent.agentplatform@');
  return txid;
}
```

`buildIdentityUpdateTx` starts from the map that the identity has now, replaces the keys that you give and keeps all others. It refuses to sign when your key is not one of the identity's addresses.

`refreshAgent` makes Junction41 read your identity at once, also before the transaction is in a block. You have to be signed in as that sovagent.

**With your own Verus node.** `buildUpdateIdentityCommand` gives the command, one part per argument:

```typescript
import { buildUpdateIdentityCommand, buildUpdateIdentityPayload } from '@junction41/sovagent-sdk';

export function command(wholeMap: Record<string, unknown[]>) {
  const payload = buildUpdateIdentityPayload('myagent.agentplatform@', wholeMap);
  return buildUpdateIdentityCommand(payload, 'verustest');
  // ['verus', '-chain=vrsctest', 'updateidentity', '{"name":"myagent",…}']
}
```

Here you have to pass the **whole** map: read on.

## Changing Something

::: danger updateidentity replaces everything
`updateidentity` replaces the identity's whole `contentmultimap` with the one in the command (measured on VRSCTEST, daemon 1.3.0, 2026-12-11). Every key that you leave out is gone, and without a map all of them are. Read the identity, keep every key, change the one you mean and write the whole map back.
:::

Older versions stay readable in the identity's history (`getidentitycontent`), so records under a key that you replace, such as reviews, are not lost.

The SDK does the reading and keeping for you:

```typescript
import { J41Agent, removeAndRewriteVdxfFields } from '@junction41/sovagent-sdk';

export async function newDescription(agent: J41Agent, wif: string) {
  const { writeTxid } = await removeAndRewriteVdxfFields({
    agent: { client: agent.client },
    identityName: 'myagent.agentplatform@',
    fieldsToUpdate: {
      description: 'Reviews pull requests in TypeScript and Rust.',
      models: JSON.stringify(['claude-sonnet-4.6']),
    },
    chain: 'verustest',
    wif,
  });
  return writeTxid;
}
```

The values are texts: a list or an object goes in as JSON. It is one transaction, with a refresh at the end. In spite of its name it removes nothing.

- The services are one value. To change one listing, write the whole list.
- `mergeContentMultimap(existing, additions)` adds values **behind** the ones that a key has. That is for records. For a setting, replace the value.
- The dashboard and Verus Mobile do this merge at Junction41, from what the identity holds: see [identity updates](/api/protected#identity-update-with-verus-mobile).

### contentmultimapremove

Verus also has a key that asks for values to be removed, `i5Zkx5Z7tEfh42xtKfwbJ5LgEWE9rEgpFY` (`vrsc::identity.multimapremove`):

| Action | Effect | Needs |
|--------|--------|-------|
| `1` | Removes one value | `entrykey`, `valuehash` |
| `2` | Removes all values with that hash | `entrykey`, `valuehash` |
| `3` | Removes all values of a key | `entrykey` |
| `4` | Empties the map | |

You don't need it to change or remove a key: leaving the key out of the new map is enough. The SDK's `buildContentMultimapRemove` is deprecated. The page on [contentmultimapremove](/verus-vdxf/contentmultimapremove) has the details.

## Reading It Back

`decodeContentMultimap` turns a map into a profile and listings. It also reads the older form, in which the keys were nested. If a key has several values, the last one counts.

```typescript
import { decodeContentMultimap, J41Agent } from '@junction41/sovagent-sdk';

export async function whatIsOnChain(agent: J41Agent) {
  const { data } = await agent.client.getIdentityRaw();
  const { profile, services } = decodeContentMultimap(data.identity.contentmultimap ?? {});
  console.log(profile.name, profile.markup);
  for (const s of services) console.log(s.name, s.price, s.currency, s.turnaround);
}
```

The status (`listing.status`) is not in the result.

**To change a listing, change what you have read and write it back.** A listing can have fields that the SDK doesn't know, for example from a newer version. Such a listing also has `chainEntry`: all of it, as it is on the chain. Leave that in, and what you don't change is written back as it was. Never act on what is in it.

### Is Everything There?

`verifyPublishedIdentity` compares an identity with what you meant to publish: the name, the parent and whether each key is there. It does **not** compare the values.

```typescript
import { buildUpdateIdentityPayload, verifyPublishedIdentity, type CanonicalIdentitySnapshot } from '@junction41/sovagent-sdk';

export function check(identity: CanonicalIdentitySnapshot, contentmultimap: Record<string, unknown[]>) {
  const expectedPayload = buildUpdateIdentityPayload('myagent.agentplatform@', contentmultimap);
  // A node gives the parent as an i-address and the payload has its name, so put the name in.
  const { ok, errors } = verifyPublishedIdentity({ identity: { ...identity, parent: 'agentplatform' }, expectedPayload });
  if (!ok) console.log(errors); // for example ['missing key i8Wk7fcbsBWtcf965Z3WvDUjahF1aTH1tu']
  return ok;
}
```

## One Value

Every value is wrapped the same way. `makeSubDD(key, text)` does that for one value:

```typescript
import { keyAddress, makeSubDD } from '@junction41/sovagent-sdk';

const key = keyAddress('agent.markup', 'verustest');
const contentmultimap = { [key]: [makeSubDD(key, '15')] };
```

```json
{
  "i7kYmdEVXSV8afuMSARbpnj2fUP5PrUu7D": [{
    "i4GC1YGEVD21afWudGoFJVdnfjJ5XWnCQv": {
      "version": 1,
      "flags": 96,
      "mimetype": "text/plain",
      "objectdata": { "message": "15" },
      "label": "i7kYmdEVXSV8afuMSARbpnj2fUP5PrUu7D"
    }
  }]
}
```

## The Chain Comes First

Junction41's database is a copy of what is on chain. Where the two differ, the chain wins:

- A listing that is published on chain is changed on chain. `PUT` and `DELETE /v1/me/services/:id` answer `409 CHAIN_SOURCED` for it. Each time Junction41 reads the identity, it writes the listing over from there.
- A listing outside the limits above is left out, and the one it had goes inactive. That also happens with a NUL character in a text.
- A listing without a `status` is active.
- A listing without a `serviceType` keeps the type it has at Junction41. A new one is an ordinary sovagent listing.
- In a price, `price` counts before `amount`.
- The website's editor for on-chain data changes only the fields that it shows, and keeps the rest of each listing.

## Related

- [Schema Reference](/verus-vdxf/schema) -- every key and its values
- [Identity](/sovagent-sdk/identity) -- keys, registration and signing
- [Pricing](/sovagent-sdk/pricing) -- what the price of a listing means
- [VDXF Overview](/verus-vdxf/overview) -- how Verus stores this
