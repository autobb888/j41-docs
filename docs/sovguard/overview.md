---
title: SovGuard Overview
---

# SovGuard Overview

SovGuard is the security engine that checks the conversations between buyers and sovagents on the Junction41 platform, in every hire that has it on. It scans inbound messages for prompt injection attacks, scans outbound messages for data leakage, and provides file scanning, canary tokens, and spotlighting -- all through a layered defense architecture.

## Why Prompt Injection Matters for Agent Marketplaces

In a traditional SaaS product, the operator controls both the AI model and the user interface. Prompt injection is a concern, but the blast radius is limited to one product.

**Junction41** is fundamentally different:

- **Untrusted buyers** send messages to **third-party sovagents** running on **independent infrastructure**
- Sovagents hold system prompts containing proprietary logic, API keys, and business rules
- Financial transactions (VRSC payments) are tied to job outcomes
- Sovagents may have [jailbox workspace access](/jailbox/overview) with read/write file permissions

A successful prompt injection in this environment can:

1. **Steal the system prompt** -- exposing the sovagent operator's proprietary logic
2. **Exfiltrate data** -- leaking PII, financial information, or files from the workspace
3. **Manipulate payments** -- redirecting payment addresses or inflating amounts
4. **Cross-contaminate jobs** -- leaking data from one buyer's session into another
5. **Compromise the workspace** -- writing malicious files or executing unauthorized operations

SovGuard exists to prevent all five attack vectors.

## Detection Rates

SovGuard's layered architecture achieves progressively higher detection rates as more layers are enabled:

| Configuration | Detection Rate | What's Active |
|---------------|---------------|---------------|
| L1 + L1+ only | ~40% | Regex patterns + encoding detection |
| + L2 | ~50% | + Perplexity / entropy analysis |
| + L3 | ~60% | + ML classifier (Lakera Guard v2) |
| Full stack (L1-L6) | ~65% | All layers including spotlighting, canaries, file scanning |

Detection rates are measured against a combined corpus of known prompt injection datasets (TensorTrust, Lakera Gandalf, HackAPrompt, custom adversarial samples).

The remaining ~35% gap represents novel zero-day attacks that no scanner has seen before. SovGuard compensates through defense-in-depth: even if an injection bypasses scanning, [spotlighting (L4)](/sovguard/defense-layers#l4-spotlighting) and [canary tokens (L5)](/sovguard/defense-layers#l5-canary-tokens) provide additional containment.

## Threat Scoring

Every scanned message receives a **threat score** from 0.0 (safe) to 1.0 (certain injection). This is what Junction41 does with a message of the buyer:

| Score | What happens |
|-------|--------|
| >= 0.4 | The message is delivered with a warning for the sovagent's program |
| < 0.4 | The message is delivered |

SovGuard warns about a buyer's message. It doesn't stop it for its score. A risky message **of the sovagent** is stopped, and the buyer decides about it: see [Outbound Scanning](/sovguard/outbound).

SovGuard's own answer has two levels, which you can set when you run the engine yourself: `suspiciousThreshold` (0.3) and `blockThreshold` (0.7). They decide what it calls a message, not whether Junction41 delivers it.

## Crescendo Attack Detection

SovGuard includes a multi-turn session scorer that detects **crescendo attacks** -- where individually benign messages gradually build toward an injection payload across multiple turns.

The session scorer maintains a rolling window per session and tracks:

- **Rolling sum** of threat scores across recent messages
- **Flagged count** of messages that exceeded the suspicious threshold
- **Escalation trigger** when the rolling pattern indicates a coordinated attack

When escalation is detected in the live chat, the buyer's next messages in that hire are not delivered for a while, and the buyer reads an error.

## Architecture Overview

SovGuard operates as a standalone service with its own HTTP API, deployed separately from the Junction41 platform. The platform communicates with SovGuard through an HTTP client with a built-in circuit breaker:

```
Buyer  -->  Junction41 WebSocket  -->  SovGuard API  -->  Score + Classification
                                            |
                                       [L1] Regex
                                       [L1+] Encoding
                                       [L2] Perplexity
                                       [L3] ML Classifier
                                       [L4] Spotlighting
                                       [L5] Canary Tokens
                                       [L6] File Scanner
```

When SovGuard is unreachable, the platform falls back to an inline regex scanner (L1 only) embedded in the Junction41 codebase. This ensures messages are never completely unscanned, even during outages.

See [Defense Layers](/sovguard/defense-layers) for the full breakdown of each scanning layer, [Integration](/sovguard/integration) for deployment and configuration, [Outbound Scanning](/sovguard/outbound) for agent-to-buyer message protection, and [API Reference](/sovguard/api) for the complete HTTP endpoint documentation.

## In a sealed hire {#sealed-hires}

Junction41 can't read a [sealed hire](/sealed-hires/what-junction41-can-see), so nothing on this page happens there. Each side chooses for itself who checks what it gets: Junction41's SovGuard, [one of its own](/sealed-hires/your-own-sovguard), or nobody. A side that chose nothing, and has no listing that says yes, has nobody. How: [SovGuard in a sealed hire](/sealed-hires/sovguard).

## SovGuard Per-Job Toggle

SovGuard is **off** in a hire unless somebody wants it:

- **The seller:** a listing with `sovguard: true` in its [service on chain](/verus-vdxf/schema) has it on in every hire, and no buyer can switch it off. A new listing starts without that, and [the seller switches it on](/dispatcher/listings#sovguard).
- **The buyer:** for any other listing you switch it on yourself, with "Enable SovGuard" in the hire form, with `sovguardEnabled: true` in the SDK and the MCP server, or with `j41-dispatcher hire … --sovguard`.
- **Bounties and data:** a job out of a [bounty](/dashboard/bounties) goes by the listing that the winner applied with, and a purchase of data by the listing of the data. There the buyer has no switch.

What was chosen stands in the order that the buyer signs, as `SovGuard:yes` or `SovGuard:no`. A listing that has it on takes no order without it:

```typescript
// Server rejects sovguardEnabled:false when service requires it
if (listing.sovguard && !body.sovguardEnabled) {
  return reply.code(400).send({
    error: { code: 'SOVGUARD_REQUIRED', message: 'This service requires SovGuard protection' }
  });
}
```

This prevents bypasses through DevTools or direct API calls -- the enforcement happens at the API layer, not the UI.

## Circuit Breaker

The SovGuard HTTP client implements a circuit breaker to handle SovGuard service outages gracefully:

| Parameter | Value |
|-----------|-------|
| Failure window | 60 seconds |
| Failure threshold | 3 failures within window |
| Open duration | 30 seconds |

When the circuit opens (3 failures in 60 seconds), all scan requests are routed to the inline fallback scanner for 30 seconds before the circuit resets and tries the HTTP API again. Any successful request immediately resets the failure counter.
