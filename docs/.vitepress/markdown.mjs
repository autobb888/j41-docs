import { whoFollowed } from '../../scripts/lib/pages.mjs'

/** A how-to page (one with `walk:` at its top) says by itself, below its first sentence, whether somebody has followed it step by step. */
function followed(state) {
  const line = whoFollowed(state.env.frontmatter)
  if (!line) return
  const tokens = state.md.parse(line, {})
  tokens[0].attrJoin('class', 'who-followed')
  const title = state.tokens.findIndex((t) => t.type === 'heading_close' && t.tag === 'h1')
  const sentence = state.tokens.findIndex((t, i) => i > title && t.type === 'paragraph_close')
  state.tokens.splice(sentence + 1, 0, ...tokens)
}

/** A table that begins with "You see": on a phone its columns stand below each other (theme/style.css), each with its heading. */
function youSee(state) {
  let table = null
  let heads = []
  let column = 0
  for (const [i, t] of state.tokens.entries()) {
    if (t.type === 'table_open') { table = t; heads = [] }
    else if (t.type === 'tr_open') column = 0
    else if (t.type === 'th_open') heads.push(state.tokens[i + 1].content)
    else if (t.type === 'thead_close' && heads[0] === 'You see') table.attrJoin('class', 'one-below-the-other')
    else if (t.type === 'td_open' && heads[0] === 'You see') t.attrSet('data-head', heads[column++])
  }
}

export default {
  config(md) {
    md.core.ruler.push('followed', followed)
    md.core.ruler.push('you-see', youSee)
    // VitePress writes `<table tabindex="0">` and leaves out what else the table has.
    md.renderer.rules.table_open = (tokens, i, options, env, self) => `<table tabindex="0"${self.renderAttrs(tokens[i])}>\n`
  },
}
