<template>
  <main class="home">
    <!-- ==================================================================
         Hero — editorial split: statement on the left, live panel right
         ================================================================== -->
    <section class="hero" aria-labelledby="home-title">
      <div class="hero-grid">
        <div class="hero-copy">
          <p class="hero-eyebrow">
            <span class="hero-eyebrow-dot" aria-hidden="true"></span>
            Mindoro State University
            <span class="hero-eyebrow-sep" aria-hidden="true">/</span>
            RITE
          </p>

          <h1 id="home-title" class="hero-title">
            Research that becomes
            <em class="hero-em">impact</em>
            for Mindoro and MIMAROPA.
          </h1>

          <p class="hero-lead">
            RITE advances evidence-based research, community-driven extension,
            and technology transfer across the region — turning inquiry into
            measurable change for the communities we serve.
          </p>

          <div class="hero-actions">
            <router-link to="/research" class="hero-btn hero-btn--solid">
              Explore our research
              <span class="hero-btn-arrow" aria-hidden="true">→</span>
            </router-link>
            <router-link to="/centers" class="hero-btn hero-btn--line">
              View research centers
            </router-link>
          </div>

          <dl class="hero-stats" aria-label="Institutional highlights">
            <div class="hero-stat">
              <dt>Research centers</dt>
              <dd>{{ String(centerCount).padStart(2, "0") }}</dd>
            </div>
            <div class="hero-stat">
              <dt>Ecosystem partners</dt>
              <dd>120<span class="hero-stat-suffix">+</span></dd>
            </div>
            <div class="hero-stat">
              <dt>Focus areas</dt>
              <dd>04</dd>
            </div>
          </dl>
        </div>

        <div class="hero-panel">
          <PublicDashboard
            :layout="homepageLayout"
            :metrics="publicMetrics"
            :updated-at="publicMetricsUpdatedAt"
            :show-centers-panel="false"
          />
        </div>
      </div>

      <!-- Focus-area ticker -->
      <div class="focus-strip" aria-label="Focus areas">
        <div class="focus-track">
          <template v-for="(area, idx) in homePageOverviews" :key="`focus-${idx}`">
            <router-link :to="area.path" class="focus-item">
              <span class="focus-index">{{ String(idx + 1).padStart(2, "0") }}</span>
              <span class="focus-name">{{ area.title }}</span>
            </router-link>
          </template>
          <template v-for="(area, idx) in homePageOverviews" :key="`focus-dup-${idx}`">
            <span class="focus-item" aria-hidden="true">
              <span class="focus-index">{{ String(idx + 1).padStart(2, "0") }}</span>
              <span class="focus-name">{{ area.title }}</span>
            </span>
          </template>
        </div>
      </div>
    </section>

    <!-- ==================================================================
         Announcement
         ================================================================== -->
    <section class="announcement-section" aria-label="Announcement">
      <AnnouncementCard
        :announcement="activeAnnouncement"
        :loading="announcementLoading"
        :error="announcementError"
      />
    </section>

    <!-- ==================================================================
         Key areas of impact — asymmetric bento
         ================================================================== -->
    <section class="section" aria-labelledby="impact-title">
      <div class="container">
        <header class="section-head">
          <div class="section-head-main">
            <p class="rite-eyebrow">Capabilities</p>
            <h2 id="impact-title" class="section-title">Key areas of impact</h2>
          </div>
          <p class="section-note">
            Four mandates, one agenda — moving research from the archive into
            farms, classrooms, enterprises and policy.
          </p>
        </header>

        <div class="impact-grid">
          <article
            v-for="(card, idx) in homeFeatureCards"
            :key="card.id"
            class="impact-card"
            :class="`impact-card--${idx}`"
          >
            <span class="impact-index">{{ String(card.id).padStart(2, "0") }}</span>
            <h3 class="impact-title">{{ card.title }}</h3>
            <p class="impact-desc">{{ card.description }}</p>
            <span class="impact-rule" aria-hidden="true"></span>
          </article>
        </div>
      </div>
    </section>

    <!-- ==================================================================
         Spotlight — numbered rail + detail panel
         ================================================================== -->
    <section class="section section--muted" aria-labelledby="spotlight-title">
      <div class="container">
        <header class="section-head">
          <div class="section-head-main">
            <p class="rite-eyebrow">Spotlight</p>
            <h2 id="spotlight-title" class="section-title">Inside the ecosystem</h2>
          </div>
          <button
            type="button"
            class="spot-toggle"
            :aria-pressed="spotlightPaused ? 'true' : 'false'"
            @click="spotlightPaused = !spotlightPaused"
          >
            <span class="spot-toggle-icon" aria-hidden="true">{{ spotlightPaused ? "▶" : "❙❙" }}</span>
            {{ spotlightPaused ? "Play" : "Pause" }}
            <span class="sr-only">automatic spotlight rotation</span>
          </button>
        </header>

        <div
          class="spotlight"
          @mouseenter="spotlightHover = true"
          @mouseleave="spotlightHover = false"
          @focusin="spotlightHover = true"
          @focusout="spotlightHover = false"
        >
          <nav class="spot-rail" aria-label="Spotlight areas">
            <button
              v-for="(item, idx) in homePageOverviews"
              :key="idx"
              type="button"
              class="spot-btn"
              :class="{ 'is-active': spotlightIdx === idx }"
              :aria-pressed="spotlightIdx === idx ? 'true' : 'false'"
              @click="selectSpotlight(idx)"
            >
              <span class="spot-num">{{ String(idx + 1).padStart(2, "0") }}</span>
              <span class="spot-name">{{ item.title }}</span>
              <span class="spot-bar" aria-hidden="true"></span>
            </button>
          </nav>

          <div class="spot-body">
            <transition name="spot-fade" mode="out-in">
              <article :key="spotlightIdx" class="spot-panel">
                <p class="spot-kicker">
                  {{ String(spotlightIdx + 1).padStart(2, "0") }}
                  <span aria-hidden="true">/</span>
                  {{ String(homePageOverviews.length).padStart(2, "0") }}
                </p>
                <h3 class="spot-title">{{ spotlight.title }}</h3>
                <p class="spot-desc">{{ spotlight.description }}</p>

                <ul class="spot-tags" aria-label="Related topics">
                  <li v-for="tag in spotlight.tags" :key="tag" class="spot-tag">{{ tag }}</li>
                </ul>

                <router-link :to="spotlight.path" class="spot-link">
                  Explore focus area
                  <span aria-hidden="true">→</span>
                </router-link>
              </article>
            </transition>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================================================================
         News
         ================================================================== -->
    <section class="section" aria-labelledby="news-title">
      <div class="container">
        <header class="section-head">
          <div class="section-head-main">
            <p class="rite-eyebrow">News &amp; Events</p>
            <h2 id="news-title" class="section-title">Latest updates</h2>
          </div>
          <router-link to="/news" class="section-link">
            View all news
            <span aria-hidden="true">→</span>
          </router-link>
        </header>

        <div v-if="homeNewsItems.length" class="news-grid">
          <article
            v-for="(item, idx) in homeNewsItems.slice(0, 6)"
            :key="item.id"
            class="news-card"
            :class="{ 'news-card--lead': idx === 0 }"
          >
            <router-link :to="`/news/${item.id}`" class="news-link">
              <div class="news-media">
                <img
                  v-if="item.image && !failedImages.has(item.id)"
                  :src="resolveImageUrl(item.image)"
                  :alt="item.title"
                  loading="lazy"
                  class="news-img"
                  @error="onImageError(item.id)"
                />
                <div v-else class="news-img-fallback" aria-hidden="true">
                  <span class="news-img-mark">RITE</span>
                </div>
                <span class="news-badge">{{ item.category }}</span>
              </div>

              <div class="news-body">
                <p class="news-date">{{ item.date }}</p>
                <h3 class="news-title" :class="{ 'news-title--lead': idx === 0 }">{{ item.title }}</h3>
                <p class="news-desc">{{ newsTeaser(item.description) }}</p>
                <span class="news-more" aria-hidden="true">Read →</span>
              </div>
            </router-link>
          </article>
        </div>

        <div v-else class="news-empty">
          <p class="news-empty-kicker">Newsroom</p>
          <p class="news-empty-title">No updates published yet</p>
          <p class="news-empty-text">
            Research stories, events and announcements will appear here as the
            office publishes them.
          </p>
          <router-link to="/contact" class="news-empty-link">Get in touch →</router-link>
        </div>
      </div>
    </section>

    <!-- ==================================================================
         Closing call to action
         ================================================================== -->
    <section class="cta-band" aria-labelledby="cta-title">
      <div class="container cta-inner">
        <div class="cta-copy">
          <p class="cta-kicker">Collaborate with RITE</p>
          <h2 id="cta-title" class="cta-title">
            Have a research question, a technology, or a community in mind?
          </h2>
        </div>
        <div class="cta-actions">
          <router-link to="/contact" class="cta-btn cta-btn--solid">
            Start a conversation
            <span aria-hidden="true">→</span>
          </router-link>
          <router-link to="/extension" class="cta-btn cta-btn--line">
            See extension work
          </router-link>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";

import { homeFeatureCards, homePageOverviews } from "@/data/siteData";
import { newsService } from "@/services/newsService";
import { publicMetricsService } from "@/services/publicMetricsService";
import { homepageLayoutService } from "@/services/homepageLayoutService";
import { announcementService } from "@/services/announcementService";
import { resolveStorageUrl } from "@/services/mediaService";
import { defaultLayout } from "@/publicHomepage/widgetRegistry";

import PublicDashboard from "@/components/publicHomepage/PublicDashboard.vue";
import AnnouncementCard from "@/components/AnnouncementCard.vue";

const homeNewsItems = ref([]);
const failedImages = ref(new Set());

const onImageError = (id) => {
  const next = new Set(failedImages.value);
  next.add(id);
  failedImages.value = next;
};

const publicMetrics = ref(null);
const publicMetricsUpdatedAt = ref(null);
const homepageLayout = ref(defaultLayout());

const DEFAULT_CENTERS = [
  { slug: "mindoro-development", title: "Mindoro Development", count: 0 },
  { slug: "digital-innovation", title: "Digital Innovation & Cybersecurity", count: 0 },
  { slug: "environmental-studies", title: "Environmental Studies", count: 0 },
  { slug: "fisheries-research", title: "Fisheries R&D", count: 0 },
  { slug: "mimaropa-food", title: "MIMAROPA Food Innovation", count: 0 },
  { slug: "island-education", title: "Island Education", count: 0 },
  { slug: "peace-criminology", title: "Peace, Criminology & Law", count: 0 },
  { slug: "smart-agriculture", title: "Smart Agriculture & Biosystems", count: 0 },
  { slug: "textile-fiber", title: "Natural Textile Fiber", count: 0 },
];

const centerBreakdown = computed(() => {
  const rows = publicMetrics.value?.breakdowns?.centers_inquiry;
  return Array.isArray(rows) && rows.length ? rows : DEFAULT_CENTERS;
});

const centerCount = computed(() => centerBreakdown.value.length || 9);

const activeAnnouncement = ref(null);
const announcementLoading = ref(true);
const announcementError = ref(false);

let publicMetricsInterval = null;

const newsTeaser = (html) => {
  const div = document.createElement("div");
  div.innerHTML = html || "";
  const text = (div.textContent || "").trim();
  return text.length > 160 ? `${text.slice(0, 160)}…` : text;
};

const resolveImageUrl = (url) => resolveStorageUrl(url);

/* Spotlight -------------------------------------------------------------- */
const spotlightIdx = ref(0);
const spotlightPaused = ref(false);
const spotlightHover = ref(false);
const prefersReducedMotion =
  typeof window !== "undefined" && window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

let spotlightInterval = null;

const spotlight = computed(() => homePageOverviews[spotlightIdx.value] || homePageOverviews[0]);

const selectSpotlight = (idx) => {
  spotlightIdx.value = idx;
  resetSpotlightInterval();
};

const resetSpotlightInterval = () => {
  if (spotlightInterval) clearInterval(spotlightInterval);
  spotlightInterval = setInterval(() => {
    if (spotlightPaused.value || spotlightHover.value || prefersReducedMotion) return;
    spotlightIdx.value = (spotlightIdx.value + 1) % homePageOverviews.length;
  }, 9000);
};

onMounted(async () => {
  try {
    announcementLoading.value = true;
    announcementError.value = false;
    const announcementData = await announcementService.getActive();
    activeAnnouncement.value = announcementData ?? null;
    announcementError.value = false;
  } catch (e) {
    console.warn("Announcement load failed", e);
    announcementError.value = true;
    activeAnnouncement.value = null;
  } finally {
    announcementLoading.value = false;
  }

  try {
    const newsData = await newsService.getAll();
    homeNewsItems.value = Array.isArray(newsData) ? newsData : [];
  } catch (e) {
    console.warn("News load failed", e);
    homeNewsItems.value = [];
  }

  resetSpotlightInterval();

  const loadPublicDashboard = async () => {
    try {
      const metricsData = await publicMetricsService.get();
      publicMetrics.value = metricsData;
      publicMetricsUpdatedAt.value = metricsData?.generated_at
        ? new Date(metricsData.generated_at)
        : new Date();
    } catch (e) {
      console.warn("Public metrics failed", e);
      if (!publicMetricsUpdatedAt.value) publicMetricsUpdatedAt.value = new Date();
    }

    try {
      const layoutData = await homepageLayoutService.getPublic();
      if (layoutData) homepageLayout.value = layoutData;
    } catch (e) {
      console.warn("Homepage layout failed — using defaults", e);
    }
  };

  await loadPublicDashboard();
  publicMetricsInterval = setInterval(loadPublicDashboard, 30000);
});

onUnmounted(() => {
  if (spotlightInterval) clearInterval(spotlightInterval);
  if (publicMetricsInterval) clearInterval(publicMetricsInterval);
});
</script>

<style scoped>
/* --------------------------------------------------------------------------
   Page frame
   -------------------------------------------------------------------------- */
.home {
  width: 100%;
  background: var(--color-bg);
  font-family: var(--font-body);
}

.container {
  width: 100%;
  max-width: var(--content-max);
  margin: 0 auto;
  padding-inline: var(--page-pad-x);
}

.section {
  padding-block: var(--section-pad-y);
  padding-inline: 0;
}

.section--muted {
  background: var(--color-surface-muted);
  border-block: 1px solid var(--rule);
}

/* --------------------------------------------------------------------------
   Hero
   -------------------------------------------------------------------------- */
.hero {
  position: relative;
  overflow: hidden;
  color: #ffffff;
  background:
    radial-gradient(90% 120% at 88% -20%, rgba(52, 211, 153, 0.22) 0%, transparent 58%),
    radial-gradient(70% 90% at 0% 100%, rgba(215, 245, 127, 0.08) 0%, transparent 60%),
    linear-gradient(160deg, #04240f 0%, #06331c 52%, #094a25 100%);
}

.hero::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.055) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.055) 1px, transparent 1px);
  background-size: 96px 96px;
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.7), transparent 85%);
  pointer-events: none;
}

.hero-grid {
  position: relative;
  width: 100%;
  max-width: var(--content-wide);
  margin: 0 auto;
  padding: clamp(2.25rem, 5vw, 4.5rem) var(--page-pad-x) clamp(2rem, 4vw, 3.5rem);
  display: grid;
  grid-template-columns: minmax(0, 1.02fr) minmax(0, 0.98fr);
  gap: clamp(1.75rem, 4vw, 3.5rem);
  align-items: start;
}

.hero-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  padding-top: clamp(0rem, 1.5vw, 1rem);
}

.hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  margin: 0 0 1.35rem;
  font-family: var(--font-heading);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.68);
}

.hero-eyebrow-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent-lime);
  box-shadow: 0 0 0 4px rgba(215, 245, 127, 0.16);
  flex: none;
}

.hero-eyebrow-sep {
  color: rgba(255, 255, 255, 0.3);
}

.hero-title {
  margin: 0;
  max-width: 17ch;
  font-family: var(--font-heading);
  font-size: clamp(2.35rem, 5.2vw, 4.15rem);
  font-weight: 800;
  line-height: 0.99;
  letter-spacing: -0.04em;
  color: #ffffff;
  text-wrap: balance;
}

.hero-em {
  font-family: var(--font-editorial);
  font-style: italic;
  font-weight: 400;
  letter-spacing: -0.02em;
  color: var(--accent-lime);
  padding-right: 0.04em;
}

.hero-lead {
  margin: 1.5rem 0 0;
  max-width: 52ch;
  font-size: clamp(0.98rem, 1.25vw, 1.1rem);
  line-height: 1.7;
  color: rgba(232, 244, 236, 0.82);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1.85rem;
}

.hero-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  min-height: 48px;
  padding: 0.8rem 1.5rem;
  border-radius: var(--radius-pill);
  font-family: var(--font-heading);
  font-size: 0.88rem;
  font-weight: 700;
  line-height: 1;
  text-decoration: none;
  border: 1px solid transparent;
  transition: background-color var(--transition-base), color var(--transition-base),
    border-color var(--transition-base), transform var(--transition-base);
}

.hero-btn--solid {
  background: #ffffff;
  color: var(--rite-green-900);
}

.hero-btn--solid:hover {
  background: var(--accent-lime);
  transform: translateY(-1px);
}

.hero-btn-arrow {
  transition: transform var(--transition-base);
}

.hero-btn--solid:hover .hero-btn-arrow {
  transform: translateX(3px);
}

.hero-btn--line {
  background: transparent;
  color: #ffffff;
  border-color: rgba(255, 255, 255, 0.32);
}

.hero-btn--line:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.6);
}

.hero-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, auto));
  gap: 0;
  width: 100%;
  max-width: 460px;
  margin: 2.25rem 0 0;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.16);
}

.hero-stat {
  padding-right: 1.5rem;
}

.hero-stat + .hero-stat {
  padding-left: 1.5rem;
  border-left: 1px solid rgba(255, 255, 255, 0.14);
}

.hero-stat dt {
  margin-bottom: 0.35rem;
  font-family: var(--font-heading);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(232, 244, 236, 0.6);
}

.hero-stat dd {
  margin: 0;
  font-family: var(--font-heading);
  font-size: clamp(1.6rem, 2.4vw, 2.15rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.03em;
  color: #ffffff;
}

.hero-stat-suffix {
  font-size: 0.6em;
  vertical-align: super;
  color: var(--accent-lime);
  margin-left: 1px;
}

/* Live panel */
.hero-panel {
  min-width: 0;
  width: 100%;
}

/* Focus ticker */
.focus-strip {
  position: relative;
  overflow: hidden;
  border-top: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(0, 0, 0, 0.16);
}

.focus-track {
  display: flex;
  width: max-content;
  animation: focus-marquee 46s linear infinite;
}

.focus-strip:hover .focus-track,
.focus-strip:focus-within .focus-track {
  animation-play-state: paused;
}

.focus-item {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.95rem clamp(1rem, 2vw, 1.75rem);
  border-right: 1px solid rgba(255, 255, 255, 0.12);
  font-family: var(--font-heading);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.68);
  text-decoration: none;
  white-space: nowrap;
  transition: color var(--transition-fast), background-color var(--transition-fast);
}

a.focus-item:hover {
  color: var(--accent-lime);
  background: rgba(255, 255, 255, 0.04);
}

.focus-index {
  font-size: 0.62rem;
  color: rgba(215, 245, 127, 0.55);
  letter-spacing: 0.06em;
}

@keyframes focus-marquee {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .focus-track {
    animation: none;
    flex-wrap: nowrap;
  }
}

/* --------------------------------------------------------------------------
   Announcement
   -------------------------------------------------------------------------- */
.announcement-section {
  background: var(--color-bg);
  padding-top: 1rem;
}

/* --------------------------------------------------------------------------
   Section headers
   -------------------------------------------------------------------------- */
.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.5rem 2.5rem;
  flex-wrap: wrap;
  padding-bottom: 1.35rem;
  border-bottom: 1px solid var(--rule);
  margin-bottom: clamp(1.75rem, 3vw, 2.75rem);
}

.section-head-main {
  min-width: 0;
}

.section-title {
  margin: 0.5rem 0 0;
  font-family: var(--font-heading);
  font-size: var(--text-2xl);
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.03em;
  color: var(--rite-green-900);
}

.section-note {
  margin: 0;
  max-width: 40ch;
  font-size: 0.9rem;
  line-height: 1.65;
  color: var(--color-text-muted);
}

.section-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 44px;
  font-family: var(--font-heading);
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: var(--rite-green-700);
  text-decoration: none;
  border-bottom: 1px solid transparent;
  transition: border-color var(--transition-fast), color var(--transition-fast);
}

.section-link:hover {
  color: var(--rite-green-900);
  border-bottom-color: var(--rite-green-700);
}

/* --------------------------------------------------------------------------
   Impact bento
   -------------------------------------------------------------------------- */
.impact-grid {
  display: grid;
  grid-template-columns: 1.15fr 1fr 1fr;
  grid-auto-rows: minmax(0, auto);
  gap: 1px;
  background: var(--rule);
  border: 1px solid var(--rule);
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.impact-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: clamp(1.4rem, 2.6vw, 2.15rem);
  background: #ffffff;
  min-width: 0;
  transition: background-color var(--transition-base);
}

.impact-card:hover {
  background: #fbfcf6;
}

.impact-card--0 {
  grid-column: 1;
  grid-row: 1 / span 2;
  justify-content: flex-end;
  background: linear-gradient(165deg, #06331c 0%, #094a25 100%);
  color: #ffffff;
  padding: clamp(1.6rem, 3vw, 2.5rem);
}

.impact-card--0:hover {
  background: linear-gradient(165deg, #04240f 0%, #094a25 100%);
}

.impact-card--3 {
  grid-column: 2 / span 2;
}

.impact-index {
  font-family: var(--font-heading);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  color: var(--color-text-subtle);
}

.impact-card--0 .impact-index {
  color: var(--accent-lime);
}

.impact-title {
  margin: 0;
  font-family: var(--font-heading);
  font-size: clamp(1.08rem, 1.6vw, 1.3rem);
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: var(--rite-green-900);
}

.impact-card--0 .impact-title {
  font-size: clamp(1.5rem, 2.6vw, 2rem);
  color: #ffffff;
}

.impact-desc {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.65;
  color: var(--color-text-muted);
}

.impact-card--0 .impact-desc {
  font-size: 0.96rem;
  color: rgba(232, 244, 236, 0.78);
  max-width: 38ch;
}

.impact-rule {
  display: block;
  width: 34px;
  height: 2px;
  margin-top: auto;
  padding-top: 0.9rem;
  background: transparent;
}

.impact-card--0 .impact-rule {
  background: var(--accent-lime);
}

.impact-rule::before {
  content: "";
}

/* --------------------------------------------------------------------------
   Spotlight
   -------------------------------------------------------------------------- */
.spot-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 40px;
  padding: 0.4rem 0.95rem;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-pill);
  background: #ffffff;
  font-family: var(--font-heading);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--rite-green-800);
  cursor: pointer;
  transition: border-color var(--transition-fast), background-color var(--transition-fast);
}

.spot-toggle:hover {
  border-color: var(--rite-green-700);
  background: #fbfcf6;
}

.spot-toggle-icon {
  font-size: 0.6rem;
  letter-spacing: 0.05em;
}

.spotlight {
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.55fr);
  border: 1px solid var(--rule);
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: #ffffff;
}

.spot-rail {
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--rule);
  background: #ffffff;
  min-width: 0;
}

.spot-btn {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.85rem;
  width: 100%;
  min-height: 58px;
  padding: 0.9rem clamp(1rem, 2vw, 1.5rem);
  border: none;
  border-bottom: 1px solid var(--rule);
  background: transparent;
  font-family: var(--font-heading);
  font-size: 0.92rem;
  font-weight: 600;
  text-align: left;
  color: var(--color-text-muted);
  cursor: pointer;
  transition: background-color var(--transition-fast), color var(--transition-fast);
}

.spot-btn:last-child {
  border-bottom: none;
}

.spot-btn:hover {
  background: #fbfcf6;
  color: var(--rite-green-900);
}

.spot-btn.is-active {
  background: var(--color-bg);
  color: var(--rite-green-900);
  font-weight: 700;
}

.spot-num {
  flex: none;
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--color-text-subtle);
}

.spot-btn.is-active .spot-num {
  color: var(--rite-green-600);
}

.spot-name {
  flex: 1;
  min-width: 0;
  line-height: 1.3;
}

.spot-bar {
  flex: none;
  width: 2px;
  align-self: stretch;
  margin-block: -0.9rem;
  background: transparent;
  transition: background-color var(--transition-fast);
}

.spot-btn.is-active .spot-bar {
  background: var(--rite-green-700);
}

.spot-body {
  min-width: 0;
  padding: clamp(1.5rem, 3.2vw, 2.75rem);
  background: #ffffff;
}

.spot-panel {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.9rem;
  min-height: 240px;
}

.spot-kicker {
  margin: 0;
  font-family: var(--font-heading);
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  color: var(--color-text-subtle);
}

.spot-kicker span {
  color: var(--color-border-strong);
  margin-inline: 0.2rem;
}

.spot-title {
  margin: 0;
  font-family: var(--font-heading);
  font-size: clamp(1.5rem, 2.4vw, 2rem);
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.03em;
  color: var(--rite-green-900);
}

.spot-desc {
  margin: 0;
  max-width: 62ch;
  font-size: 0.95rem;
  line-height: 1.75;
  color: var(--color-text-muted);
}

.spot-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  list-style: none;
  margin: 0.35rem 0 0;
  padding: 0;
}

.spot-tag {
  padding: 0.35rem 0.75rem;
  border: 1px solid var(--rule);
  border-radius: var(--radius-pill);
  font-family: var(--font-heading);
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--color-text-muted);
  background: var(--color-bg);
}

.spot-link {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  margin-top: 0.65rem;
  min-height: 44px;
  font-family: var(--font-heading);
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--rite-green-700);
  text-decoration: none;
  transition: color var(--transition-fast), gap var(--transition-fast);
}

.spot-link:hover {
  color: var(--rite-green-900);
  gap: 0.7rem;
}

.spot-fade-enter-active,
.spot-fade-leave-active {
  transition: opacity var(--transition-base), transform var(--transition-base);
}

.spot-fade-enter-from,
.spot-fade-leave-to {
  opacity: 0;
  transform: translateY(6px);
}

/* --------------------------------------------------------------------------
   News
   -------------------------------------------------------------------------- */
.news-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(1rem, 2vw, 1.65rem);
}

.news-card {
  min-width: 0;
  background: #ffffff;
  border: 1px solid var(--rule);
  border-radius: var(--radius-sm);
  overflow: hidden;
  transition: transform var(--transition-base), border-color var(--transition-base),
    box-shadow var(--transition-base);
}

.news-card:hover {
  transform: translateY(-3px);
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-md);
}

.news-card--lead {
  grid-column: 1 / -1;
}

.news-link {
  display: flex;
  flex-direction: column;
  height: 100%;
  color: inherit;
  text-decoration: none;
}

.news-card--lead .news-link {
  flex-direction: row;
  align-items: stretch;
}

.news-media {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: var(--color-surface-muted);
  flex: none;
}

.news-card--lead .news-media {
  aspect-ratio: auto;
  width: 52%;
  min-height: 300px;
}

.news-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}

.news-card:hover .news-img {
  transform: scale(1.035);
}

.news-img-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  min-height: 180px;
  background: linear-gradient(150deg, #0b3d22, #0d5e32);
}

.news-img-mark {
  font-family: var(--font-heading);
  font-size: 1.05rem;
  font-weight: 900;
  letter-spacing: 0.22em;
  color: rgba(255, 255, 255, 0.55);
}

.news-badge {
  position: absolute;
  top: 0.8rem;
  left: 0.8rem;
  padding: 0.3rem 0.65rem;
  border-radius: var(--radius-pill);
  background: rgba(4, 36, 15, 0.82);
  backdrop-filter: blur(6px);
  color: #ffffff;
  font-family: var(--font-heading);
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.news-body {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: clamp(1.1rem, 2vw, 1.5rem);
  flex: 1;
  min-width: 0;
}

.news-card--lead .news-body {
  justify-content: center;
  padding: clamp(1.5rem, 3vw, 2.5rem);
}

.news-date {
  margin: 0;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  color: var(--color-text-subtle);
}

.news-title {
  margin: 0;
  font-family: var(--font-heading);
  font-size: 1.02rem;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.015em;
  color: var(--rite-green-900);
}

.news-title--lead {
  font-size: clamp(1.35rem, 2.4vw, 1.95rem);
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.03em;
}

.news-desc {
  margin: 0;
  font-size: 0.86rem;
  line-height: 1.65;
  color: var(--color-text-muted);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.news-card--lead .news-desc {
  font-size: 0.95rem;
  -webkit-line-clamp: 4;
  line-clamp: 4;
}

.news-more {
  margin-top: auto;
  padding-top: 0.35rem;
  font-family: var(--font-heading);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--rite-green-600);
}

.news-empty {
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-sm);
  padding: clamp(2rem, 4vw, 3rem);
  text-align: center;
  background: #ffffff;
}

.news-empty-kicker {
  margin: 0 0 0.5rem;
  font-family: var(--font-heading);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--color-text-subtle);
}

.news-empty-title {
  margin: 0 0 0.4rem;
  font-family: var(--font-heading);
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--rite-green-900);
}

.news-empty-text {
  margin: 0 auto 1rem;
  max-width: 46ch;
  font-size: 0.9rem;
  line-height: 1.65;
  color: var(--color-text-muted);
}

.news-empty-link {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  font-family: var(--font-heading);
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--rite-green-700);
  text-decoration: none;
}

/* --------------------------------------------------------------------------
   CTA band
   -------------------------------------------------------------------------- */
.cta-band {
  position: relative;
  overflow: hidden;
  background: linear-gradient(150deg, #04240f 0%, #06331c 60%, #0a4423 100%);
  color: #ffffff;
  padding-block: clamp(2.5rem, 6vw, 4.5rem);
}

.cta-band::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image: radial-gradient(circle at 88% 120%, rgba(215, 245, 127, 0.16), transparent 55%);
  pointer-events: none;
}

.cta-inner {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.75rem 3rem;
  flex-wrap: wrap;
}

.cta-copy {
  min-width: 0;
}

.cta-kicker {
  margin: 0 0 0.7rem;
  font-family: var(--font-heading);
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--accent-lime);
}

.cta-title {
  margin: 0;
  max-width: 26ch;
  font-family: var(--font-heading);
  font-size: clamp(1.55rem, 3.1vw, 2.4rem);
  font-weight: 800;
  line-height: 1.12;
  letter-spacing: -0.03em;
  color: #ffffff;
}

.cta-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
}

.cta-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 48px;
  padding: 0.75rem 1.45rem;
  border-radius: var(--radius-pill);
  font-family: var(--font-heading);
  font-size: 0.86rem;
  font-weight: 700;
  text-decoration: none;
  border: 1px solid transparent;
  transition: background-color var(--transition-base), border-color var(--transition-base),
    transform var(--transition-base);
}

.cta-btn--solid {
  background: var(--accent-lime);
  color: #04240f;
}

.cta-btn--solid:hover {
  background: #e6ffa6;
  transform: translateY(-1px);
}

.cta-btn--line {
  background: transparent;
  color: #ffffff;
  border-color: rgba(255, 255, 255, 0.32);
}

.cta-btn--line:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.6);
}

/* --------------------------------------------------------------------------
   Responsive
   -------------------------------------------------------------------------- */
@media (max-width: 1120px) {
  .hero-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 2.25rem;
  }

  .hero-copy {
    padding-top: 0;
  }

  .hero-title {
    max-width: 22ch;
  }

  .hero-panel {
    width: 100%;
  }
}

@media (max-width: 1023px) {
  .impact-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .impact-card--0 {
    grid-column: 1 / -1;
    grid-row: auto;
  }

  .impact-card--3 {
    grid-column: 1 / -1;
  }

  .spotlight {
    grid-template-columns: minmax(0, 1fr);
  }

  .spot-rail {
    flex-direction: row;
    overflow-x: auto;
    border-right: none;
    border-bottom: 1px solid var(--rule);
    scrollbar-width: none;
  }

  .spot-rail::-webkit-scrollbar {
    display: none;
  }

  .spot-btn {
    flex: 0 0 auto;
    width: auto;
    min-width: 190px;
    border-bottom: none;
    border-right: 1px solid var(--rule);
  }

  .spot-bar {
    width: auto;
    height: 2px;
    align-self: auto;
    margin: 0;
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
  }

  .news-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .news-card--lead .news-link {
    flex-direction: column;
  }

  .news-card--lead .news-media {
    width: 100%;
    min-height: 0;
    aspect-ratio: 16 / 9;
  }
}

@media (max-width: 767px) {
  .hero-stats {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    max-width: none;
  }

  .hero-stat {
    padding-right: 0.85rem;
  }

  .hero-stat + .hero-stat {
    padding-left: 0.85rem;
  }

  .hero-stat dt {
    font-size: 0.55rem;
    letter-spacing: 0.1em;
  }

  .impact-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .impact-card--3 {
    grid-column: auto;
  }

  .news-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .section-head {
    align-items: flex-start;
    flex-direction: column;
    gap: 1rem;
  }

  .cta-inner {
    flex-direction: column;
    align-items: flex-start;
  }

  .cta-actions {
    width: 100%;
  }

  .cta-btn {
    flex: 1 1 auto;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .hero-actions {
    width: 100%;
    flex-direction: column;
    align-items: stretch;
  }

  .hero-btn {
    width: 100%;
  }

  .hero-eyebrow {
    letter-spacing: 0.13em;
    font-size: 0.62rem;
  }

  .spot-body {
    padding: 1.35rem;
  }

  .spot-panel {
    min-height: 0;
  }
}
</style>
