// Feature: announcement-feature, Property 4: HTML sanitization neutralizes all script vectors
// Validates: Requirements 11.7, 14.3
import { describe, it, expect } from 'vitest'
import { sanitizeHtml } from '@/utils/sanitizeHtml'

/**
 * Parse a sanitized HTML string back into a detached document so we can make
 * structural assertions (no reliance on string matching, which is brittle).
 */
function parse(html) {
  return new DOMParser().parseFromString(html, 'text/html')
}

/** Does any element in the tree carry an attribute whose name starts with "on"? */
function hasInlineEventHandler(doc) {
  return Array.from(doc.body.querySelectorAll('*')).some((el) =>
    Array.from(el.attributes).some((attr) => attr.name.toLowerCase().startsWith('on')),
  )
}

/** Does any href/src attribute resolve to a javascript: URL? */
function hasJavascriptUrl(doc) {
  return Array.from(doc.body.querySelectorAll('[href], [src]')).some((el) => {
    return ['href', 'src'].some((name) => {
      const value = (el.getAttribute(name) || '').trim().toLowerCase()
      return value.startsWith('javascript:')
    })
  })
}

describe('sanitizeHtml — Property 4: neutralizes all script vectors', () => {
  it('returns "" for non-string / empty / null input', () => {
    expect(sanitizeHtml(null)).toBe('')
    expect(sanitizeHtml(undefined)).toBe('')
    expect(sanitizeHtml('')).toBe('')
    expect(sanitizeHtml(42)).toBe('')
    expect(sanitizeHtml({})).toBe('')
  })

  it('removes <script> elements entirely', () => {
    const out = sanitizeHtml('<p>Hello</p><script>alert(1)</script>')
    const doc = parse(out)
    expect(doc.querySelector('script')).toBeNull()
    expect(out.toLowerCase()).not.toContain('<script')
    // Safe markup preserved.
    expect(doc.querySelector('p')?.textContent).toBe('Hello')
  })

  it('removes <style> elements entirely', () => {
    const out = sanitizeHtml('<style>body{display:none}</style><p>Visible</p>')
    const doc = parse(out)
    expect(doc.querySelector('style')).toBeNull()
    expect(out.toLowerCase()).not.toContain('<style')
    expect(doc.querySelector('p')?.textContent).toBe('Visible')
  })

  it('strips inline event-handler attributes (onclick, onerror, onload, mixed case)', () => {
    const out = sanitizeHtml(
      '<div onclick="steal()"><img src="x" onerror="evil()"><a href="https://ok" OnMouseOver="x()">link</a></div>',
    )
    const doc = parse(out)
    expect(hasInlineEventHandler(doc)).toBe(false)
    // The safe href on the anchor is preserved.
    expect(doc.querySelector('a')?.getAttribute('href')).toBe('https://ok')
  })

  it('strips href whose value resolves to a javascript: URL (incl. whitespace/case)', () => {
    const out = sanitizeHtml(
      '<a href="javascript:alert(1)">x</a>' +
        '<a href="  JavaScript:alert(2)  ">y</a>' +
        '<a href="https://example.com">z</a>',
    )
    const doc = parse(out)
    expect(hasJavascriptUrl(doc)).toBe(false)
    const anchors = doc.querySelectorAll('a')
    expect(anchors[0].hasAttribute('href')).toBe(false)
    expect(anchors[1].hasAttribute('href')).toBe(false)
    // The safe https href is left intact.
    expect(anchors[2].getAttribute('href')).toBe('https://example.com')
  })

  it('strips src whose value resolves to a javascript: URL', () => {
    const out = sanitizeHtml('<img src="javascript:alert(1)"><img src="https://cdn/x.png">')
    const doc = parse(out)
    expect(hasJavascriptUrl(doc)).toBe(false)
    const imgs = doc.querySelectorAll('img')
    expect(imgs[0].hasAttribute('src')).toBe(false)
    expect(imgs[1].getAttribute('src')).toBe('https://cdn/x.png')
  })

  it('preserves safe markup, attributes, and text content', () => {
    const safe =
      '<p class="lead">Welcome to <a href="https://rite.example" title="home">RITE</a>.</p>' +
      '<ul><li>One</li><li>Two</li></ul>' +
      '<img src="/storage/banner.png" alt="Banner">'
    const out = sanitizeHtml(safe)
    const doc = parse(out)

    expect(doc.querySelector('p')?.getAttribute('class')).toBe('lead')
    const a = doc.querySelector('a')
    expect(a?.getAttribute('href')).toBe('https://rite.example')
    expect(a?.getAttribute('title')).toBe('home')
    expect(a?.textContent).toBe('RITE')
    expect(doc.querySelectorAll('li').length).toBe(2)
    const img = doc.querySelector('img')
    expect(img?.getAttribute('src')).toBe('/storage/banner.png')
    expect(img?.getAttribute('alt')).toBe('Banner')
  })

  it('property: across many generated script vectors, no vector survives while safe anchors remain', () => {
    // Deterministic generator over the documented attack surface. Each case
    // mixes one or more vectors with a known-safe anchor; the invariant is that
    // the output contains no script/style element, no on* attribute, and no
    // javascript: URL — regardless of which vectors were combined.
    const vectors = [
      '<script>bad()</script>',
      '<SCRIPT>bad()</SCRIPT>',
      '<style>*{x:y}</style>',
      '<div onclick="x()"></div>',
      '<span OnMouseOver="x()"></span>',
      '<img src="x" onerror="x()">',
      '<body onload="x()"></body>',
      '<a href="javascript:x()">a</a>',
      '<a href="  JAVASCRIPT:x() ">b</a>',
      '<img src="javascript:x()">',
      '<p onfocus="x()" tabindex="0">p</p>',
    ]
    const safeAnchor = '<a href="https://safe.example">safe</a>'

    let iterations = 0
    for (let i = 0; i < vectors.length; i++) {
      for (let j = 0; j < vectors.length; j++) {
        const input = vectors[i] + safeAnchor + vectors[j]
        const doc = parse(sanitizeHtml(input))

        expect(doc.querySelector('script')).toBeNull()
        expect(doc.querySelector('style')).toBeNull()
        expect(hasInlineEventHandler(doc)).toBe(false)
        expect(hasJavascriptUrl(doc)).toBe(false)

        // The safe anchor's href must survive untouched.
        const survivingSafe = Array.from(doc.querySelectorAll('a[href]')).some(
          (el) => el.getAttribute('href') === 'https://safe.example',
        )
        expect(survivingSafe).toBe(true)

        iterations++
      }
    }
    // Guard: ensure the generator actually exercised a broad combination set.
    expect(iterations).toBeGreaterThanOrEqual(100)
  })
})
