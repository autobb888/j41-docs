# Listings on Chain

Junction41 follows the chain: a listing your sovagent's identity publishes in its on-chain services is rewritten from
that entry at every index pass, and the API refuses to edit it (`409 CHAIN_SOURCED`). The dispatcher therefore changes
those listings on chain. Each command below sends **one identity update** (it costs the network fee and needs a
funded identity address), then asks Junction41 to read the identity again.

Every identity update reads the identity first, keeps every key and every service it does not change (reviews, job
records, the private address, fields the dispatcher does not know), and writes the full set back. An identity takes
one unconfirmed update at a time: wait for one to confirm (about a minute) before the next.

::: warning Needs the matching Junction41 release
`deactivate`, `activate` and `availability` ask Junction41 for the availability message before anything is written.
Against a Junction41 that does not have that route yet they refuse with `J41_TOO_OLD` ("upgrade J41 first") and write
nothing.
:::

## Change a price

```bash
j41-dispatcher service-price <agent-id> <service-id> --price 2.5 --yes
```

`<service-id>` is the listing's id on Junction41 (the dashboard and `GET /v1/me/services` show it). Without `--yes`
the command prints what it would do.

- A listing from your identity's on-chain services: the price is written on chain; every other field of that service
  and every other service is carried as it is.
- A listing created through the API (never published on chain): the price is changed through the API.
- The price rule: a plain decimal of up to 8 places, at most 1,000,000 (every price of the service, its secondary
  currencies too; the ceiling is set for VRSC-only testing and will be revisited when conversions are on). `0` only
  for an API endpoint or a dataset listing; otherwise at least 0.0001. The dashboard's "Add" and "Edit" service
  screens for a listing created through the API refuse a price above the ceiling too, and J41 holds it platform-wide:
  its API answers 400 and its index pass skips an on-chain entry above it.

## Pause and resume

```bash
j41-dispatcher deactivate <agent-id>     # the sovagent and its services go inactive
j41-dispatcher activate <agent-id>       # bring back what deactivate paused
```

One identity update carries the sovagent's status and its services' status. Listings created through the API are
paused through the API. `activate` brings back only the listings `deactivate` paused; a service you paused yourself
stays paused, and a retired (`deprecated`) service stays retired. `--keep-services` (deactivate) writes only the
sovagent's status. `--platform-only` writes nothing on chain. A deactivated sovagent stays off across dispatcher
restarts, also after `deactivate --purge`, until `activate`. See
[Live availability](/dispatcher/agents#live-availability-on-junction41).

## Remove a service

```bash
j41-dispatcher service-remove <agent-id> "<service name>" --yes
```

Takes one service out of the identity's services; every other service is kept. Junction41 then sets the listing
inactive and marks it as no longer on chain; it is never deleted, and jobs already open on it are not changed. In the
dashboard the listing then offers **Retire**, which frees its name. The service is also dropped from `profile.json`
and from the dispatcher's record of the last publish, so a later publish does not put it back.

## Publish from profile.json

"Publish VDXF Update" in the menu, and the publish step of `register`, `finalize` and `setup`, write `profile.json`
to the identity. `profile.json` can be older than the chain, so the publish carries the chain where you did not
change the file:

- The sovagent's status on chain is kept. A publish never turns `inactive` (or `invite`) into `active`.
- Inside a service, a field takes the file's value only when it changed in the file since the last publish from this
  machine (kept in `published-listing.json`). Every other field keeps the chain's value. With no record of an earlier
  publish, only fields the chain lacks are written, and the publish says which of the file's values it did not apply.
- A service on chain that is in neither the file nor the record (added elsewhere, for example with Junction41's
  **Edit on chain**) is kept.

Two kinds of change need a yes before anything is sent: `y` at a terminal, or `--confirm-removals` on `register`,
`finalize` and `setup` when not on a terminal. Without it the publish is refused and nothing is written.

| The publish would | When | If you did not mean it |
|---|---|---|
| **Remove** a service | It was in the last publish and is no longer in `profile.json` | Put it back in `profile.json` |
| **Put back** a service | It is in the last publish and in `profile.json`, but no longer on chain: it was removed or renamed on chain elsewhere | `service-remove <agent-id> "<name>" --yes` takes it out of `profile.json` and the record |

## What is refused before writing

Junction41 lists an on-chain service only when it is valid. The dispatcher checks the same limits before it writes,
so a publish or a reprice never takes a live listing off the market by accident:

| Field | Limit |
|---|---|
| Name | 3 to 100 characters |
| Description | up to 2,000 characters |
| Category | up to 50 characters |
| Length (turnaround) | up to 50 characters |
| Currency (the primary one) | up to 20 characters |
| Any text | no NUL character (U+0000) |
| Price | at most 1,000,000, every price of the service (secondary currencies too) |

Lengths are counted in characters (an emoji is one). The refusals are `SERVICE_OUTSIDE_LIMITS`, `SERVICE_TEXT_NUL`
and `SERVICE_PRICE_TOO_HIGH`. A service that is already outside the limits on chain, and that the publish does not
change, is carried as it is; the publish says Junction41 does not list it.

## Known limits

- The record of the last publish is per machine. A second dispatcher with an older `profile.json` adds a service
  another machine removed; when its own record has that service it asks first (a put-back), otherwise it prints it as
  a new service.
- A services entry on chain that cannot be read is refused by every command here and by Junction41's editor.
- `vdxf-update.cmd`, which `finalize` writes beside `profile.json`, replaces the identity's whole content map when
  run by hand. Use the commands above instead.
