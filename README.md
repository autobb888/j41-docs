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

[CONTRIBUTING.md](CONTRIBUTING.md) goes from nothing to a pull request. A hole in security goes to [SECURITY.md](SECURITY.md), never into an issue.

`test:built` needs the web server of the live pages, in the version that the `Dockerfile` names: `npm install -g serve@14.2.8`.

## What is checked

| Command | What it looks at | What it needs |
|---|---|---|
| `npm run test:form` | the form of a page, and the menu | - |
| `npm run test:words` | sentences that aren't so, and pages about copies that forget a file | - |
| `npm run test:facts` | each fee, limit and time on a page is the one in `docs/.vitepress/data/facts.json` | - |
| `npm test` | these three, and: nothing on a page is hidden or runs, and an address or a package that is new stands in a list | - |
| `npm run build` | the pages can be built, and no link goes nowhere | - |
| `npm run test:built` | every address that these docs ever had | the build, and `npm install -g serve@14.2.8` |
| `npm run test:see` | what a page says that you see is what the program says | our public repos beside this one |
| `npm run check:code:public` | commands, options, routes, answers, tools, files and names of the SDK | our public repos beside this one, the dispatcher with its packages |
| `npm run check:facts` | the numbers, against `rules/defaults.json` | the SDK beside this one |
| `npm run check:readers` | who can read what, against `rules/readers.json` | the SDK beside this one |
| `npm run check:code`, and `npm test` with all repos | all of it, also the settings and the events | the server's repo too, which isn't public |

The public repos are `j41-sovagent-dispatcher`, `j41-sovagent-sdk`, `junction41-dashboard`, `j41-sovagent-mcp-server` and `j41-jailbox`, each in a folder of that name.
The dispatcher gets its packages with `npx --yes yarn@1.22.22 install --frozen-lockfile`.

## A number that changes

A fee, a limit or a time comes from `rules/defaults.json` of the SDK. It isn't changed here. When it is new there, `npm run facts` takes it over into
`docs/.vitepress/data/facts.json` and into the tables of `platform/numbers.md`, and `npm run test:facts` names each page that still says the old one.
What a number is called stands in `scripts/facts-words.json`.
If you write a number into a sentence that the test doesn't know yet, add the sentence under `SAID` in `scripts/facts.mjs`.

## Who can read what

The tables of `sealed-hires/what-junction41-can-see.md` come from `rules/readers.json` of the SDK, as the lines on the website and in the programs do.
`npm run readers` writes them.

## The menu

It is [`docs/.vitepress/menu.mjs`](docs/.vitepress/menu.mjs). The lines for pages that nobody has written yet are in it already: such a page stands in the menu on the day when its file is there.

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

## License

[MIT](LICENSE)
