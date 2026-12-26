# j41-docs

The pages of [docs.junction41.io](https://docs.junction41.io).

## Development

```bash
npm ci
npm run dev       # the pages on this computer, while you write
npm run build     # what goes live
npm test          # the pages against their rules, and against the code of our other repos where they lie beside this one
npm run test:built   # after a build: every address that these docs ever had still leads to its page
```

`test:built` needs the web server of the live pages, in the version that the `Dockerfile` names: `npm install -g serve@14.2.8`.

## A page that moves

An address stays for good, because somebody may have saved it. When a page leaves:

1. Its line stands under `moves` in `test/old-addresses.json`.
2. Put the same line into `docs/public/serve.json`: `{ "source": "/old/page", "destination": "/new/page" }`. Then delete the page.
3. The new page has the marks (`{#…}`) of the old one, because a browser keeps what stands after the `#`.

`npm run addresses` puts new pages and marks on the list.

## The form of a page

A page under `docs/start`, `docs/hire` or `docs/sell` shows how to do **one thing**, so plainly that a child could follow it. [`test/fixtures/a-good-page.md`](test/fixtures/a-good-page.md) is one:

1. **The title** says what you have done at the end. Below it one sentence: who this is for.
2. **What you need:** at most five things. An earlier page is a link, not repeated.
3. **Steps with numbers,** twelve at most. One command or one press in each, then "You see". No reason is longer than one sentence.
4. **How you know that it works:** one thing to look at.
5. **When it doesn't work:** a table, `You see` and `Do this`, with the messages word for word.
6. **Next:** one link.

At most 150 lines, and no pictures: they get old, and nobody notices. A word such as "endpoint" or "VerusID" is a link to `/start/words`.

### The marks

Every block of code says on its first line what it is. Readers don't see that; a program can then follow the page.

| Mark | It means |
|---|---|
| ` ```bash run ` | Type this. `bash run stays`: this window stays open, and the next command goes into another one |
| ` ```text see ` | This comes back. `…` is what differs each time. `<job>` is remembered, and filled in where a later command has it |
| ` ```text ask ` | The program asks, and you answer: `question → answer`, one in each line |
| ` ```json save agent-config.json ` | Save this as a file with this name |
| ` ```bash skip needs-a-card ` | Nobody follows this by machine, and why |

### At the top of the file

```yaml
title: Put your first sovagent on sale
needs: [sell/install, sell/protect]   # the pages that come first
walk: machine                         # a program can follow it. person: it needs a phone, or eyes
walked: { on: 2027-01-08, with: dispatcher 2.42.1, where: Ubuntu 24.04 }
wallet: [Scan, Confirm]               # only with walk: person: the words in bold that stand in the wallet, not on our website
```

From `walked` the page writes its last line by itself: who followed it, or that nobody has yet.

`npm run test:form` says what is missing. `npm run test:see` looks for every word that you say the reader sees in the source of our programs.
