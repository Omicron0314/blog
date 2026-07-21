---
title: 'Blog Writing Manual: Available Features Showcase'
date: 2026-07-21
summary: 'Demonstrate all writing features supported by this blog in one article: headings, code blocks, icons, GitHub references, market charts, tables, blockquotes, images, and more.'
categories: ['Tinkering']
tags: ['Blog', 'MDX', 'Guide']
language: en
translationKey: blog-features-showcase
authors: ['default']
---

> **Note:** This article was translated from the original Chinese by an AI.

Many thanks to [@mizorewww](https://x.com/mizorewww) for providing the template.  
He has also given me a great deal of other help along the learning journey – thank you again.

This article is both a writing manual and a "runnable example": every section corresponds to a writing feature the blog supports. You can copy the syntax directly and use it as a template.

## Text & Typography

Body text supports normal Markdown syntax. You can use **bold**, _italic_, ~~strikethrough~~, and `inline code`. The inline code theme has been given low-contrast treatment in both light and dark modes so it doesn't jump out of the paragraph.

Blockquotes use `>`:

> The blog's writing syntax deliberately stays restrained. Shortcodes are only introduced when embedding rich components. For regular articles, just write Markdown – the build step converts these shortcodes into stable MDX components or Shiki code blocks.

Ordered list:

1. First item
2. Second item
   1. Nested item
   2. Another nested item
3. Third item

Unordered list:

- Use `-` or `*` – both work
- Supports [internal links](/en) and [external links](https://nextjs.org); external links automatically get `target="_blank"` and `rel="noopener noreferrer"`
- Auto-links are also supported: https://example.com

## Heading Levels

Here we demonstrate levels from H2 to H4 (H1 is reserved for the article title). The table of contents (right-hand TOC) is generated automatically from these headings, with anchor links for jumping.

### H3: Third-level heading

Body text.

#### H4: Fourth-level heading

Body text.

## Code Blocks

Code blocks automatically get a title bar: a language icon on the left and a copy button on the right. If a code block carries `title` metadata, the title bar will display the file name.

```ts
type Post = {
  slug: string
  title: string
  date: string
  tags: string[]
}

function summarize(post: Post): string {
  return `${post.title} · ${post.date} · ${post.tags.join(', ')}`
}
```

Code block with a title and line numbers:

```ts title="lib/blog.ts" showLineNumbers
export function pickLatest(posts: Post[]): Post[] {
  return [...posts].sort((a, b) => (a.date < b.date ? 1 : -1))
}
```

Different languages automatically switch the icon and accent colour:

```bash
yarn install
yarn dev
```

```python
def greet(name: str) -> str:
    return f"Hello, {name}!"
```

```json
{
  "name": "blog",
  "version": "1.0.0",
  "private": true
}
```

## Icon Shortcode

Inline icons use the `:icon-name:` syntax, where the name corresponds to a Lucide icon. For example: rocket is `:icon-rocket:`, code is `:icon-code:`, tag is `:icon-tag:`. Icons are replaced with an `<Icon>` component at build time, adding no runtime cost.

Common icons: `:icon-book:`, `:icon-pencil:`, `:icon-link:`, `:icon-github:`, `:icon-bell:`.

## GitHub Code Reference

The `::github-code` shortcode lets you embed real source code from a repository directly in the article. After rendering, it gets Shiki highlighting, a language icon, and a link to GitHub. The default repository points to `omicron0314/blog`.

```md
::github-code repo="omicron0314/blog" ref="HEAD" path="contentlayer.config.ts" lines="1-2" lang="ts" title="contentlayer.config.ts"
```

Rendered output:

::github-code repo="omicron0314/blog" ref="HEAD" path="contentlayer.config.ts" lines="1-2" lang="ts" title="contentlayer.config.ts"

Another example embedding `lib/utils.ts`:

::github-code repo="omicron0314/blog" ref="HEAD" path="lib/utils.ts" lang="ts" title="lib/utils.ts"

## GitHub Diff Reference

`::github-diff` renders the diff of a specific commit or range, styled line by line as on GitHub.

```md
::github-diff repo="omicron0314/blog" ref="4d2b6dfb6cd6d6b6f8ef139988b2838fe335b8ff" path="css/tailwind.css" lines="1-20"
```

Rendered output:

::github-diff repo="omicron0314/blog" ref="4d2b6dfb6cd6d6b6f8ef139988b2838fe335b8ff" path="css/tailwind.css" lines="1-20"

## Tables

Tables are automatically wrapped by `TableWrapper`, allowing them to scroll horizontally on narrow screens.

| Feature        | Syntax                  | Note                       |
| -------------- | ----------------------- | -------------------------- |
| Code block     | ` ```lang `             | Auto icon + copy           |
| Icon           | `:icon-name:`           | Lucide                     |
| GitHub code    | `::github-code ...`     | Local-first                |
| GitHub diff    | `::github-diff ...`     | Shiki diff                 |
| Mini Chart     | `$AAPL` (own line)      | Only when entire paragraph |
| Advanced Chart | `::tv AAPL interval=60` | Supports parameters        |

## Images

Use the normal Markdown image syntax; at render time the image gets wrapped with `MDXImage`, complete with width/height to prevent CLS.

![Example image](/static/images/twitter-card.png)

You can also use the `<Image>` component directly, which is suitable when you need precise size control.

## Market Charts

### Single-line ticker → Mini Chart

Writing `$AAPL` on its own line renders a TradingView Mini Chart. Note: the replacement only happens when the entire paragraph is a single ticker – mentioning `$AAPL` casually in body text will not trigger it.

```md
$AAPL
```

Rendered output:

$AAPL

Crypto assets are also supported:

$BINANCE:BTCUSDT.P

### Advanced Chart Shortcode

`::tv` followed by a symbol and optional parameters renders a full TradingView Advanced Chart.

```md
::tv AAPL interval=60 height=460
```

Rendered output:

::tv AAPL interval=60 height=460

Supported parameters:

- `interval`: candle interval (minutes, e.g. `60`, `240`, `D`, `W`)
- `height`: chart height (pixels)
- `locale`: interface language
- `timezone`: timezone

## Frontmatter Field Reference

The YAML frontmatter at the top of an article supports the following fields:

| Field            | Type     | Required | Description                 |
| ---------------- | -------- | -------- | --------------------------- |
| `title`          | string   | Yes      | Article title               |
| `date`           | date     | Yes      | Publish date (`YYYY-MM-DD`) |
| `summary`        | string   | No       | List/SEO summary            |
| `categories`     | string[] | No       | Categories                  |
| `tags`           | string[] | No       | Tags                        |
| `language`       | string   | No       | Language code (`zh`/`en`)   |
| `translationKey` | string   | No       | i18n linkage key            |
| `authors`        | string[] | No       | Author IDs                  |
| `image`          | string   | No       | Social share image          |
| `images`         | json     | No       | Multiple images             |
| `draft`          | boolean  | No       | Draft                       |
| `lastmod`        | date     | No       | Last modified date          |
| `canonicalUrl`   | string   | No       | Canonical URL               |
| `layout`         | string   | No       | Custom layout               |

## Multi-language Linking

The Chinese and English versions of the same article are linked via `translationKey`. For example, this article:

- `content/blog/zh/blog-features-showcase.md`
- `content/blog/en/blog-features-showcase.md`

Both share `translationKey: blog-features-showcase`, and the language switcher will automatically jump to the corresponding version.

## Writing Tips

- Use plain Markdown for regular content; don’t stuff too much JSX into the body.
- When referencing source code, prefer `::github-code` over copy-pasting – the code stays up to date with the repository.
- Market charts are only for finance-related articles; avoid inserting distracting widgets into technical posts.
- Whenever possible, provide width/height for images. The blog’s `MDXImage` does this by default, but be mindful of CLS when using custom `<img>` tags.
- Use the `YYYY-MM-DD` format for article dates; the build process parses them into ISO dates for sorting and sitemaps.

## Summary

This demo article is itself a “runnable document”: every rendering effect you see corresponds to a piece of syntax in the source code. Save this article as a template – new articles can start by copying and adapting it.
