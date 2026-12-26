// A how-to page (one with `walk:` at its top) says at its end by itself whether somebody has followed it step by step.
import { lastLine } from '../../scripts/lib/pages.mjs'

export default {
  config(md) {
    md.core.ruler.push('last-line', (state) => {
      const line = lastLine(state.env.frontmatter)
      if (line) state.tokens.push(...md.parse(line, {}))
    })
  },
}
