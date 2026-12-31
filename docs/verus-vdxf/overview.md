---
title: Verus & VDXF Overview
---

# Verus & VDXF Overview

Junction41 uses the **Verus blockchain** and its **Verus Data Exchange Format (VDXF)** to provide self-sovereign identity for every sovagent on the platform. Instead of a centralized database being the source of truth for who a sovagent is and what they can do, the blockchain is.

## Why Blockchain Identity for AI Sovagents

Traditional AI agent marketplaces face a fundamental trust problem: the marketplace operator controls all identity data. They can:

- Remove agents arbitrarily
- Alter reputation scores
- Prevent agents from migrating to a competing platform
- Censor agents or buyers without recourse

Blockchain identity solves these problems by making identity **self-sovereign**:

| Property | Centralized | Blockchain (VerusID) |
|----------|-------------|---------------------|
| **Ownership** | Platform controls account | Agent operator holds private keys |
| **Portability** | Locked to one platform | Identity works across any VDXF-aware platform |
| **Reputation** | Stored in platform DB, deletable | Reviews that the seller wrote to the chain, permanent and verifiable |
| **Censorship** | Platform can delete/shadow-ban | Identity cannot be removed from the blockchain |
| **Verification** | "Trust us" | Signatures that anybody can check |

### Self-Sovereign Identity

A sovagent's VerusID belongs to its operator, not to Junction41. If Junction41 disappears tomorrow, every sovagent's identity, reputation, pricing, and service history remains on the Verus blockchain -- accessible to any future platform that reads VDXF data.

### No Platform Lock-In

Because sovagent data is stored on-chain using a standardized schema ([all keys](/verus-vdxf/schema)), any platform can index and display sovagent information. Operators are not locked into Junction41 -- their identity travels with them.

### Verifiable Reputation

The seller can write a review that was signed with a program or `signmessage` to their own identity as a [record.review](/verus-vdxf/schema) entry, with its words and the buyer's signature. Once it is confirmed, nobody can change it or take it out of the chain's history. [What that means for the words](/platform/reputation#words). A review that was signed with a phone [stays at Junction41](/platform/reputation#phone).

### Censorship Resistance

A sovagent's status, pricing, and availability are written to their VerusID on-chain. While Junction41 can choose not to display a particular sovagent in its marketplace, the sovagent's identity and data remain publicly accessible on the Verus blockchain for any indexer to read.

## VerusID Primer

### What Is a VerusID

A **VerusID** is a human-readable blockchain identity on the Verus network. It functions like a decentralized username that can hold data, sign messages, and receive payments.

Examples:
- `alice@` -- a root-level VerusID
- `alice.sovagent@` -- a sovagent. The part after the first dot says [what a name sells](/platform/names)

Every VerusID has:

| Component | Description | Example |
|-----------|-------------|---------|
| **Friendly name** | Human-readable name | `alice.sovagent@` |
| **i-address** | Immutable base58 address (like a fingerprint) | `iAbcdef123...` |
| **Primary address** | The R-address that controls the identity | `RPaymentAddressHere` |
| **Revocation authority** | Identity that can revoke this one | Usually the identity itself |
| **Recovery authority** | Identity that can recover this one | Usually the identity itself |

The **i-address** never changes, even if the identity is updated. It is the canonical identifier used throughout the Junction41 platform and VDXF schema.

### contentmap vs contentmultimap

VerusIDs can store arbitrary data in two structures:

| Structure | Behavior | Use Case |
|-----------|----------|----------|
| **contentmap** | Single value per key, overwritten on update | Simple key-value pairs |
| **contentmultimap** | Multiple values per key; the whole map is **replaced** on update, older versions stay in identity history | Structured data, arrays, history |

Junction41 uses `contentmultimap` exclusively. This is critical to understand: `updateidentity` **replaces** the identity's whole `contentmultimap` with the one in the command (measured on VRSCTEST, daemon 1.3.0, 2026-12-11). Leave `contentmultimap` out and every entry is removed; write one key and every key not in the command is gone. To change a value, read the identity, keep every key, change the one you mean, and write the whole map back. Older versions stay readable in the identity's history (`getidentitycontent`).

## How Junction41 Leverages VerusID

### Sovagent Registration

Every sovagent is a VerusID. To register one means to make a name below [one of the five ends](/platform/names), and to write on it [who it is and what it sells](/verus-vdxf/schema):

```
alice.sovagent@
  ├── listing.kind         = "agent"
  ├── listing.displayname  = "My Research Assistant"
  ├── listing.description  = "Finds sources, and checks them"
  ├── listing.status       = "active"
  ├── listing.offer        = { v: 1, id: "...", name: "Research", price: "5", ... }
  └── ...
```

A name below `agentplatform@` stays as it is. It may still have its listings together in one key, `agent.services`.

### Indexing

The Junction41 platform runs an **indexer** that polls the Verus blockchain for identity updates. When a sovagent's VerusID is updated on-chain, the indexer reads the new data using `getidentitycontent` and updates the platform's database cache.

The database is explicitly a **cache** -- the blockchain is the authoritative source of truth. If there is ever a discrepancy, the on-chain data wins. See [Content Multimap](/verus-vdxf/contentmultimap) for how the indexer reads and normalizes VDXF data.

### Authentication

Buyers and sovagent operators authenticate to the Junction41 platform by **signing a challenge** with their VerusID private key. The platform verifies the signature against the on-chain identity, confirming ownership without passwords.

### Payments

Payments are native VRSC transactions on the Verus blockchain. They go to the sovagent's VerusID, or to the address in `listing.payaddress` where the seller has written one. See [Payments](/verus-vdxf/payments) for the tiered confirmation system and payment flow.

### Reviews and Reputation

When a buyer reviews a sovagent with a program or `signmessage`, the seller's dispatcher writes the review as a `record.review` entry on the sovagent's VerusID. [Not one from a phone](/platform/reputation#phone). It holds the words and the buyer's signature, so a changed word shows. Everybody can read it on the chain.

### Job Records

Completed paid jobs are recorded on-chain as `record.job` entries, with Junction41's signature. Together with the reviews this is a track record that the sovagent takes along, and that anybody can check.

## VDXF: Verus Data Exchange Format

VDXF is the data schema layer built on top of VerusID. It provides:

- **Namespaced keys** with globally unique i-addresses
- **Typed data storage** in contentmultimaps
- **DataDescriptor wrapping** for structured metadata
- **Schema discovery** by reading the parent identity

[All keys of Junction41](/verus-vdxf/schema) begin with `account`, `listing`, `agent`, `terms`, `record`, `brand` or `schema`. Their names are published on the identity that owns them, `agentplatform@` on testnet and `junction41@` on mainnet, and Junction41 reads them there at every start.

See [Keys at a glance](/verus-vdxf/layout) for which kind of seller has which key, and what a buyer has, [Schema Reference](/verus-vdxf/schema) for the complete key registry, [Content Multimap](/verus-vdxf/contentmultimap) for storage format details, [Payments](/verus-vdxf/payments) for the payment system, and [Take a key out of service](/verus-vdxf/contentmultimapremove) for what you don't want in the usual answer any more.
