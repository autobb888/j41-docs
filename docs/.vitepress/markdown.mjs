import { notOpenYet, whoFollowed } from '../../scripts/lib/pages.mjs'

/** Below its first sentence a page says by itself that its matter isn't open yet (`soon:` at its top), and a how-to page (`walk:`) whether somebody has followed it step by step. */
function belowTheFirstSentence(state) {
  const top = state.env.frontmatter
  const lines = [['not-open-yet', notOpenYet(top)], ['who-followed', whoFollowed(top)]].filter(([, line]) => line)
  if (!lines.length) return
  const title = state.tokens.findIndex((t) => t.type === 'heading_close' && t.tag === 'h1')
  const sentence = state.tokens.findIndex((t, i) => i > title && t.type === 'paragraph_close')
  state.tokens.splice(sentence + 1, 0, ...lines.flatMap(([name, line]) => {
    const tokens = state.md.parse(line, {})
    tokens[0].attrJoin('class', name)
    return tokens
  }))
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

/**
 * The chart of verus-vdxf/layout.md, a table that begins with "In plain words" (theme/style.css). The first cell of a line says what the line is about. A
 * line in which only that cell has words is a heading for the lines below it, over all columns.
 */
function sideBySide(state) {
  const { tokens } = state
  const gone = new Set()
  const headings = new Set()
  let chart = null
  let line = null
  for (const [i, t] of tokens.entries()) {
    if (t.type === 'table_open' && tokens.slice(i).find((x) => x.type === 'inline')?.content === 'In plain words') chart = t.meta = { isChart: true }
    if (!chart) continue
    if (t.type === 'tr_open') line = { open: t, cells: [] }
    else if (t.type === 'td_open') line.cells.push(i)
    else if (t.type === 'inline') for (const c of t.children) if (c.type === 'code_inline') c.meta = chart
    if (t.type === 'table_close') { t.meta = chart; chart = null }
    if (t.type !== 'tr_close' || !line.cells.length) continue
    const [first, ...others] = line.cells
    for (const at of [first, first + 2]) tokens[at].tag = 'th'
    tokens[first].attrSet('scope', 'row')
    if (others.some((at) => tokens[at + 1].content)) continue
    line.open.attrJoin('class', 'group')
    headings.add(first + 1)
    tokens[first].attrSet('colspan', String(line.cells.length))
    for (const at of others) for (const x of [at, at + 1, at + 2]) gone.add(x)
  }
  // The words of such a heading have a box of their own: it stays in sight when the chart moves sideways.
  const boxed = (t) => [new state.Token('heading_box_open', 'div', 1), t, new state.Token('heading_box_close', 'div', -1)]
  if (gone.size) state.tokens = tokens.flatMap((t, i) => (gone.has(i) ? [] : headings.has(i) ? boxed(t) : [t]))
}

export default {
  config(md) {
    md.core.ruler.push('below-the-first-sentence', belowTheFirstSentence)
    md.core.ruler.push('you-see', youSee)
    md.core.ruler.push('side-by-side', sideBySide)
    // VitePress writes `<table tabindex="0">` and leaves out what else the table has.
    md.renderer.rules.table_open = (tokens, i, options, env, self) => (tokens[i].meta?.isChart ? '<div class="side-by-side" tabindex="0"><table>\n' : `<table tabindex="0"${self.renderAttrs(tokens[i])}>\n`)
    md.renderer.rules.table_close = (tokens, i) => `</table>${tokens[i].meta?.isChart ? '</div>' : ''}\n`
    // In the narrow boxes of the chart a long key breaks behind a dot or before a capital, never inside a word.
    const code = md.renderer.rules.code_inline
    md.renderer.rules.code_inline = (tokens, i, ...more) => (tokens[i].meta?.isChart
      ? code(tokens, i, ...more).replace(/>([^<]+)</, (_, name) => `>${name.replace(/\.(?=\w)/g, '.<wbr>').replace(/([a-z])(?=[A-Z])/g, '$1<wbr>')}<`)
      : code(tokens, i, ...more))
  },
}
