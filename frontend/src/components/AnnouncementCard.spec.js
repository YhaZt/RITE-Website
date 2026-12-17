import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import AnnouncementCard from '@/components/AnnouncementCard.vue'

// Resolve storage URLs to a predictable absolute URL so image assertions are
// stable regardless of the environment's VITE_API_BASE_URL.
vi.mock('@/services/mediaService', () => ({
  resolveStorageUrl: (path) => {
    if (!path) return ''
    if (path.startsWith('http://') || path.startsWith('https://')) return path
    return `http://api.test${path.startsWith('/') ? '' : '/'}${path}`
  },
}))

/**
 * Install a matchMedia stub that reports the given reduced-motion preference.
 * Returns the stub so tests can simulate a live preference change.
 */
function stubMatchMedia(prefersReduced) {
  let changeHandler = null
  const mql = {
    matches: prefersReduced,
    media: '(prefers-reduced-motion: reduce)',
    addEventListener: (_event, handler) => {
      changeHandler = handler
    },
    removeEventListener: () => {
      changeHandler = null
    },
    // Fire a change the component's listener is subscribed to.
    _emit(matches) {
      this.matches = matches
      if (changeHandler) changeHandler({ matches })
    },
  }
  window.matchMedia = vi.fn().mockReturnValue(mql)
  return mql
}

const baseAnnouncement = {
  title: 'Semester Kickoff',
  content: '<p>Welcome back to campus.</p>',
  icon: '📣',
  image: null,
  type: 'general',
  display_date: '2025-02-01',
}

describe('AnnouncementCard', () => {
  beforeEach(() => {
    // Default: motion allowed (matchMedia reports reduce = false).
    stubMatchMedia(false)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    delete window.matchMedia
  })

  it('renders the loading state and hides card/empty/error (Req 11.4)', () => {
    const wrapper = mount(AnnouncementCard, {
      props: { loading: true, announcement: null, error: false },
    })

    const status = wrapper.find('.ann-loading')
    expect(status.exists()).toBe(true)
    expect(status.attributes('role')).toBe('status')
    expect(status.text()).toContain('Loading')

    expect(wrapper.find('.ann-card').exists()).toBe(false)
    expect(wrapper.find('.ann-empty').exists()).toBe(false)
    expect(wrapper.find('.ann-error').exists()).toBe(false)
  })

  it('renders the error state isolated to the card without leaking internals (Req 11.6)', () => {
    const wrapper = mount(AnnouncementCard, {
      props: { loading: false, announcement: null, error: true },
    })

    const alert = wrapper.find('.ann-error')
    expect(alert.exists()).toBe(true)
    expect(alert.attributes('role')).toBe('alert')
    expect(alert.attributes('aria-live')).toBe('assertive')
    // A generic, user-facing message — no stack traces / status codes / URLs.
    const text = alert.text()
    expect(text).toContain('couldn')
    expect(text).not.toMatch(/\b(500|error:|stack|http|undefined)\b/i)

    expect(wrapper.find('.ann-card').exists()).toBe(false)
    expect(wrapper.find('.ann-empty').exists()).toBe(false)
  })

  it('renders a card WITH an image region when image is present (Req 11.1, 11.2)', () => {
    const wrapper = mount(AnnouncementCard, {
      props: {
        announcement: {
          ...baseAnnouncement,
          image: '/storage/announcements/banner.jpg',
        },
      },
    })

    expect(wrapper.find('.ann-card').exists()).toBe(true)
    expect(wrapper.find('.ann-title').text()).toBe('Semester Kickoff')

    const figure = wrapper.find('.ann-image-wrap')
    expect(figure.exists()).toBe(true)
    const img = wrapper.find('img.ann-image')
    expect(img.exists()).toBe(true)
    expect(img.attributes('src')).toBe('http://api.test/storage/announcements/banner.jpg')
    // Image has a meaningful text alternative (Req 13.2).
    expect(img.attributes('alt')).toContain('Semester Kickoff')

    // Sanitized content is rendered.
    expect(wrapper.find('.ann-content').html()).toContain('Welcome back to campus.')
  })

  it('renders a card WITHOUT an image region when image is empty (Req 11.3)', () => {
    const wrapper = mount(AnnouncementCard, {
      props: { announcement: { ...baseAnnouncement, image: '' } },
    })

    expect(wrapper.find('.ann-card').exists()).toBe(true)
    expect(wrapper.find('.ann-image-wrap').exists()).toBe(false)
    expect(wrapper.find('img.ann-image').exists()).toBe(false)
  })

  it('hides the image region once the image fails to load (Req 11.3)', async () => {
    const wrapper = mount(AnnouncementCard, {
      props: {
        announcement: { ...baseAnnouncement, image: '/storage/broken.jpg' },
      },
    })

    expect(wrapper.find('.ann-image-wrap').exists()).toBe(true)
    await wrapper.find('img.ann-image').trigger('error')
    expect(wrapper.find('.ann-image-wrap').exists()).toBe(false)
  })

  it('renders the empty state with the Shiny Pill on success + null (Req 11.5)', () => {
    const wrapper = mount(AnnouncementCard, {
      props: { loading: false, announcement: null, error: false },
    })

    const empty = wrapper.find('.ann-empty')
    expect(empty.exists()).toBe(true)
    expect(empty.attributes('role')).toBe('status')

    const pill = wrapper.find('.ann-pill')
    expect(pill.exists()).toBe(true)
    expect(pill.text()).toBe('Something is Coming...')
    // Shine animation class applied while motion is allowed.
    expect(pill.classes()).toContain('ann-pill-shine')

    expect(wrapper.find('.ann-card').exists()).toBe(false)
  })

  describe('per-type accent (Req 11.8)', () => {
    it.each([
      ['general', 'ann-card--general'],
      ['event', 'ann-card--event'],
      ['urgent', 'ann-card--urgent'],
    ])('applies the %s accent class', (type, expectedClass) => {
      const wrapper = mount(AnnouncementCard, {
        props: { announcement: { ...baseAnnouncement, type } },
      })
      const card = wrapper.find('.ann-card')
      expect(card.classes()).toContain(expectedClass)
    })
  })

  describe('reduced-motion static fallback (Req 12.4)', () => {
    it('does not apply the flicker animation class when reduced motion is preferred', async () => {
      stubMatchMedia(true)
      const wrapper = mount(AnnouncementCard, {
        props: { announcement: { ...baseAnnouncement } },
      })
      // onMounted reads the preference; let the reactive update flush to the DOM.
      await wrapper.vm.$nextTick()
      expect(wrapper.find('.ann-title').classes()).not.toContain('ann-flicker')
    })

    it('does not apply the shine class to the empty-state pill when reduced motion is preferred', async () => {
      stubMatchMedia(true)
      const wrapper = mount(AnnouncementCard, {
        props: { announcement: null },
      })
      await wrapper.vm.$nextTick()
      expect(wrapper.find('.ann-pill').classes()).not.toContain('ann-pill-shine')
    })

    it('applies the flicker animation class when motion is allowed', async () => {
      stubMatchMedia(false)
      const wrapper = mount(AnnouncementCard, {
        props: { announcement: { ...baseAnnouncement } },
      })
      await wrapper.vm.$nextTick()
      expect(wrapper.find('.ann-title').classes()).toContain('ann-flicker')
    })

    it('reacts to a live reduced-motion preference change within render', async () => {
      const mql = stubMatchMedia(false)
      const wrapper = mount(AnnouncementCard, {
        props: { announcement: { ...baseAnnouncement } },
      })
      expect(wrapper.find('.ann-title').classes()).toContain('ann-flicker')

      // User switches on "reduce motion" at the OS level.
      mql._emit(true)
      await wrapper.vm.$nextTick()
      expect(wrapper.find('.ann-title').classes()).not.toContain('ann-flicker')
    })
  })
})
