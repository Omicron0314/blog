import { describe, expect, it } from 'vitest'
import { getSameDocumentFragmentId } from '@/lib/articleFragment'

const articleUrl = 'https://blog.omicron0314.com/zh/blog-features-showcase/?view=full'

describe('same-document article fragments', () => {
  it('decodes a fragment on the exact current document', () => {
    expect(getSameDocumentFragmentId('#%E9%97%AE%E9%A2%98%E4%B8%80', articleUrl)).toBe('问题一')
    expect(getSameDocumentFragmentId(`${articleUrl}#footnote-1`, articleUrl)).toBe('footnote-1')
  })

  it.each([
    'https://example.com/zh/blog-features-showcase/?view=full#heading',
    'https://blog.omicron0314.com/zh/another-post/?view=full#heading',
    'https://blog.omicron0314.com/zh/blog-features-showcase/?view=summary#heading',
    'https://blog.omicron0314.com/zh/blog-features-showcase/?view=full',
  ])('rejects a fragment outside the exact current document: %s', (href) => {
    expect(getSameDocumentFragmentId(href, articleUrl)).toBeNull()
  })

  it('rejects malformed fragment encoding without throwing', () => {
    expect(getSameDocumentFragmentId('#%E0%A4%A', articleUrl)).toBeNull()
  })
})
