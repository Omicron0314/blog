export type SiteMetadata = {
  title: string
  author: string
  headerTitle: string
  description: string
  language: string
  theme: 'system' | 'dark' | 'light'
  siteUrl: string
  siteRepo: string
  socialBanner: string
  email: string
  github: string
  x: string
  telegram: string
  analytics: {
    umami: {
      websiteId?: string
    }
  }
}

const siteMetadata: SiteMetadata = {
  title: 'Omicron0314',
  author: 'Omicron0314',
  headerTitle: 'Omicron0314',
  description: '𝐒𝐞𝐞𝐤𝐢𝐧𝐠 𝐦𝐞𝐚𝐧𝐢𝐧𝐠.',
  language: 'zh-CN',
  theme: 'dark', // system, dark or light
  siteUrl: 'https://blog.omicron0314.com',
  siteRepo: 'https://github.com/omicron0314/blog',
  socialBanner: '/static/images/twitter-card.png',
  email: 'www@omicron0314.com',
  github: 'https://github.com/omicron0314',
  x: 'https://x.com/@nagisakaoru0314',
  telegram: 'https://t.me/omicron0314',
  analytics: {
    umami: {
      websiteId: process.env.NEXT_UMAMI_ID,
    },
  },
}

export default siteMetadata
