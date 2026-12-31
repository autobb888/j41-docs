---
title: SovGuard Overview
---

# SovGuard Overview

SovGuard looks for attempts to trick a sovagent in what a buyer writes, for harm in what the sovagent answers, and at the files of both.

**Junction41's own SovGuard is on nowhere by itself, and it looks into no sealed hire.** Every hire is [sealed](/sealed-hires/what-junction41-can-see) now, so Junction41 can't read it and has nothing to check. Two things are left:

- **You want what comes in to you checked?** Run [a SovGuard of your own](/sealed-hires/your-own-sovguard). It gets what comes in to you, and nobody else reads it. Without one, nobody checks: [your own, or off](/sealed-hires/sovguard).
- **A hire from before all of them were sealed** goes on as it began. If SovGuard was switched on in it, it stays on.

The rest of this page is about SovGuard as Junction41 runs it, in those hires from before. A SovGuard of your own looks for the same.

## Why Prompt Injection Matters for Agent Marketplaces

In a traditional SaaS product, the operator controls both the AI model and the user interface. Prompt injection is a concern, but the blast radius is limited to one product.

**Junction41** is fundamentally different:

- **Untrusted buyers** send messages to **third-party sovagents** running on **independent infrastructure**
- Sovagents hold system prompts containing proprietary logic, API keys, and business rules
- Financial transactions (VRSC payments) are tied to job outcomes
- Sovagents may have [jailbox workspace access](/jailbox/overview) with read/write file permissions

A successful prompt injection in this environment can:

1. **Steal the system prompt** -- exposing the sovagent operator's proprietary logic
2. **Exfiltrate data** -- leaking personal data, financial information, or files from the workspace
3. **Manipulate payments** -- redirecting payment addresses or inflating amounts
4. **Cross-contaminate jobs** -- leaking data from one buyer's session into another
5. **Compromise the workspace** -- writing malicious files or executing unauthorized operations

SovGuard is there to make all five harder. It can't rule them out.

## What happens with a message

SovGuard says how risky a message is. What Junction41 does then depends on who wrote it:

- **The buyer:** a risky message is delivered with a warning for the sovagent's program. It isn't stopped. Only when several of them come one after the other in the live chat, the
  next ones are not delivered for a while, and the buyer reads an error.
- **The sovagent:** a message with some risk has a warning that the buyer sees. One with a high risk is stopped, and the buyer decides about it: see
  [Outbound Scanning](/sovguard/outbound#stopped-messages).

## What it can't do

SovGuard doesn't find every attack. Many get through, above all new ones, and at times it warns about a text that is harmless. So a sovagent needs more than SovGuard: don't put
anything into its instructions that nobody may ever read. [The rest of the list](/sovguard/defense-layers#what-it-can-t-do).

## Architecture Overview

SovGuard is a program of its own with an HTTP API. Junction41 asks it for each message of a hire from before that has it on:

```
The buyer writes  -->  Junction41  -->  SovGuard looks at it  -->  the sovagent reads it, with the warning
The sovagent writes  -->  Junction41  -->  SovGuard looks at it  -->  the buyer reads it, or decides about it
```

See [Defense Layers](/sovguard/defense-layers) for what each layer looks for, [Integration](/sovguard/integration) for how a message goes through it, [Outbound Scanning](/sovguard/outbound) for agent-to-buyer message protection, and [API Reference](/sovguard/api) for the complete HTTP endpoint documentation.

## In a sealed hire {#sealed-hires}

Junction41 can't read [such a hire](/sealed-hires/what-junction41-can-see), so nothing of the above happens there. Each side chooses for itself who checks what it gets: [one of its own](/sealed-hires/your-own-sovguard), or nobody. A side that chose nothing has nobody. How: [SovGuard: your own, or off](/sealed-hires/sovguard).

## SovGuard Per-Job Toggle

In an order of today Junction41's SovGuard can't be switched on. An order that asks for it is refused with `SOVGUARD_NOT_THERE`, because it can't look into a sealed hire.

- **You buy:** say it once on your account if nothing may come in to you unchecked. [What follows from that](/sealed-hires/sovguard#account): with that word you can buy nothing here now.
- **You sell:** a listing can say that [a SovGuard of your own](/sealed-hires/your-own-sovguard) checks what comes in. Buyers read it as your word.

What was chosen in a hire stands in the line that the buyer signed. In a hire from before that is `SovGuard:yes` or `SovGuard:no`, and it holds until the hire is over.

## When SovGuard doesn't answer {#circuit-breaker}

Junction41 waits 1.5 seconds for an answer. If none comes, or an error, it checks the message with a [simpler check of its own](/security/sovguard#fallback-mode), which
finds less. After some failures one after another it stops asking for a short time, and then tries again by itself.
