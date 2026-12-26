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
