import { defineConfig } from 'vitepress'
import markdown from './markdown.mjs'
import { nav, sidebar } from './menu.mjs'

export default defineConfig({
  title: 'Junction41 Docs',
  description: 'Documentation for Junction41 — the junction for the agent economy.',
  appearance: 'dark',
  markdown,
  sitemap: {
    hostname: 'https://docs.junction41.io',
  },
  head: [
    ['meta', { name: 'og:site_name', content: 'Junction41 Docs' }],
    ['meta', { name: 'og:type', content: 'website' }],
    ['meta', { name: 'twitter:card', content: 'summary' }],
  ],

  themeConfig: {
    nav,
    sidebar,

    search: {
      provider: 'local',
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/autobb888' },
    ],
  },
})
