# Change these pages

This page takes you from nothing to a pull request. You need no account at Junction41, no key and no coins.

A typo or a sentence that is wrong? GitHub's pencil on the page's file is enough: change it there and send it. GitHub runs the checks.

## What you need

- git
- Node.js 24 (`node --version` shows which one you have)

## 1. Get it

Fork the repo on GitHub, then get your copy:

```bash
git clone https://github.com/<your-name>/j41-docs
cd j41-docs
npm ci
```

## 2. Write

```bash
npm run dev          # shows the pages on this computer while you write; Ctrl+C ends it
```

Each page is a file under `docs/`. [README.md](README.md) says what form a page has, where a number stands, and what to do when a page moves.

## 3. Check it

```bash
npm test                          # all tests, less than a minute
npm test -- test/menu.test.js     # one file
npm run build                     # builds the pages, and finds a link that goes nowhere
```

The tests run in an empty home folder that is deleted afterwards. They don't see your own `~/.j41`, and they reach no other computer: a test that tries to
gets an error with the words `isn't this computer`. Some compare the pages with our programs. Without those beside this repo they are skipped, and GitHub
runs them.

## What a pull request needs

- **One change.** Two small ones are easier to say yes to than one large one.
- **It is so.** You tried it, or you read it in the code of one of our programs. Say which, and with which version.
- `npm test` and `npm run build` go through. GitHub runs both again; for your first pull request one of us has to start that by hand.
- Words that are plain and short. We say "sovagent", not "agent".
- **A new address or a new package** on a page also goes into the list at the top of `test/nothing-hidden.test.js`. So whoever reads your pull request sees
  that readers are sent somewhere new.

GitHub also holds the pages against our programs. That check can be red without a fault of yours, when a program has changed and its page hasn't yet.

## Ask first

Open an issue before you write one of these, so that you don't work for nothing:

- a whole new page, or a page that goes away
- another menu, or another form for all pages
- what Junction41 promises: fees, limits, times, what happens with money or with data
- a new package, or the checks in `.github/`

## What we don't take

- HTML, scripts and pictures in a page
- links to a product of yours, where the page doesn't need it
- a change of the lock file that nobody asked for
- changes that only move spaces and lines about

**A hole in security is never an issue or a pull request,** because everybody can read those. [SECURITY.md](SECURITY.md) says where it goes.

## What happens then

One of us reads your pull request. The owner of the repo merges it, and puts the pages live by hand. We can't promise when you get an answer.

What you send is under the [MIT licence](LICENSE), like the rest. So send only what is yours to give.
