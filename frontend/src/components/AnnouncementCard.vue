<template>
  <section class="announcement-region" aria-label="Site announcement">
    <!-- Loading state (Req 11.4, 13.5) -->
    <div
      v-if="loading"
      class="ann-loading"
      role="status"
    >
      <span class="ann-spinner" aria-hidden="true"></span>
      <span class="ann-loading-text">Loading announcement…</span>
    </div>

    <!-- Error state (Req 11.6, 13.6) — isolated, no internal details leaked -->
    <div
      v-else-if="error"
      class="ann-error"
      role="alert"
      aria-live="assertive"
    >
      <span class="ann-error-icon" aria-hidden="true">!</span>
      <p class="ann-error-text">The announcement couldn’t be loaded right now.</p>
    </div>

    <!-- Card state (Req 11.1, 11.2, 11.3, 11.7, 11.8, 11.9) -->
    <article
      v-else-if="announcement"
      class="ann-card"
      :class="accentClass"
    >
      <!-- Large icon on the LEFT (Req 11.1); decorative — title conveys info (Req 13.2) -->
      <div class="ann-icon-col">
        <span class="ann-icon" aria-hidden="true">{{ iconGlyph }}</span>
      </div>

      <div class="ann-body-col">
        <!-- TOP-RIGHT: title + display_date (Req 11.1) -->
        <header class="ann-head">
          <h2
            class="ann-title"
            :class="{ 'ann-flicker': flickerActive }"
          >
            {{ announcement.title }}
          </h2>
          <p v-if="announcement.display_date" class="ann-date">
            <time :datetime="announcement.display_date">{{ formattedDate }}</time>
          </p>
        </header>

        <!-- Optional image region ONLY when image is non-empty (Req 11.2/11.3) -->
        <figure v-if="hasImage" class="ann-image-wrap">
          <img
            class="ann-image"
            :src="resolvedImage"
            :alt="imageAlt"
            loading="lazy"
            @error="onImageError"
          />
        </figure>

        <!-- BOTTOM-RIGHT: sanitized content (Req 11.7, 14.3) -->
        <!-- eslint-disable-next-line vue/no-v-html -->
        <div class="ann-content" v-html="safeContent"></div>
      </div>
    </article>

    <!-- Empty state (Req 11.5): Shiny Pill placeholder -->
    <div
      v-else
      class="ann-empty"
      role="status"
    >
      <span
        class="ann-pill"
        :class="{ 'ann-pill-shine': !reducedMotion }"
      >
        Something is Coming...
      </span>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import { sanitizeHtml } from "@/utils/sanitizeHtml";
import { resolveStorageUrl } from "@/services/mediaService";

const props = defineProps({
  announcement: { type: Object, default: null },
  loading: { type: Boolean, default: false },
  error: { type: Boolean, default: false },
});

// --- Reduced-motion reactive flag (Req 12.4, 12.5) ---
const reducedMotion = ref(false);
let mediaQuery = null;

const onMotionChange = (event) => {
  reducedMotion.value = event.matches;
};

onMounted(() => {
  if (typeof window !== "undefined" && window.matchMedia) {
    mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotion.value = mediaQuery.matches;
    // addEventListener is the modern API; fall back for older engines.
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", onMotionChange);
    } else if (mediaQuery.addListener) {
      mediaQuery.addListener(onMotionChange);
    }
  }
});

onUnmounted(() => {
  if (!mediaQuery) return;
  if (mediaQuery.removeEventListener) {
    mediaQuery.removeEventListener("change", onMotionChange);
  } else if (mediaQuery.removeListener) {
    mediaQuery.removeListener(onMotionChange);
  }
});

// Flicker animation only when motion is allowed (Req 12.1, 12.4).
const flickerActive = computed(() => !reducedMotion.value);

// --- Per-type accent (Req 11.8) ---
const accentClass = computed(() => {
  const type = props.announcement?.type;
  if (type === "urgent") return "ann-card--urgent";
  if (type === "event") return "ann-card--event";
  return "ann-card--general";
});

// --- Content sanitization before v-html (Req 11.7, 14.3) ---
const safeContent = computed(() => sanitizeHtml(props.announcement?.content || ""));

// --- Image handling (Req 11.2/11.3, 13.2) ---
const imageHidden = ref(false);
const hasImage = computed(
  () => !imageHidden.value && !!(props.announcement?.image && String(props.announcement.image).trim() !== "")
);
const resolvedImage = computed(() => resolveStorageUrl(props.announcement?.image || ""));
// Meaningful alt conveying purpose; the title gives context (Req 13.2).
const imageAlt = computed(() => {
  const title = props.announcement?.title;
  return title ? `Illustration for announcement: ${title}` : "Announcement image";
});
const onImageError = () => {
  imageHidden.value = true;
};

// --- Icon rendering ---
// The project has no Material Icons webfont loaded; icons are rendered as text
// glyphs (consistent with Home.vue's glyph-based icon containers). A stored
// icon value is shown as-is; when absent a neutral bell glyph is used.
const iconGlyph = computed(() => {
  const icon = props.announcement?.icon;
  return icon && String(icon).trim() !== "" ? String(icon).trim() : "🔔";
});

// --- Date formatting (display_date is already a calendar date string) ---
const formattedDate = computed(() => {
  const raw = props.announcement?.display_date;
  if (!raw) return "";
  const parsed = new Date(`${raw}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
});
</script>

<style scoped>
.announcement-region {
  max-width: var(--content-max);
  margin: 0 auto;
  padding: 2rem 1.5rem;
  font-family: "Plus Jakarta Sans", sans-serif;
}

/* ---------- Card ---------- */
.ann-card {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 1.75rem;
  align-items: start;
  background: #ffffff;
  border: 1px solid rgba(9, 74, 37, 0.08);
  border-left: 6px solid #094a25;
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 10px 30px -18px rgba(9, 74, 37, 0.22);
}

/* Per-type accents (Req 11.8) */
.ann-card--general {
  border-left-color: #094a25;
}
.ann-card--event {
  border-left-color: #2563eb;
  background: linear-gradient(135deg, #ffffff 0%, #eff6ff 100%);
}
.ann-card--urgent {
  border-left-color: #dc2626;
  background: linear-gradient(135deg, #ffffff 0%, #fef2f2 100%);
}

.ann-icon-col {
  display: flex;
  align-items: flex-start;
  justify-content: center;
}

.ann-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 72px;
  height: 72px;
  border-radius: 18px;
  background: rgba(16, 185, 129, 0.1);
  color: #094a25;
  font-size: 2.25rem;
  line-height: 1;
}
.ann-card--event .ann-icon {
  background: rgba(37, 99, 235, 0.1);
  color: #1d4ed8;
}
.ann-card--urgent .ann-icon {
  background: rgba(220, 38, 38, 0.1);
  color: #b91c1c;
}

.ann-body-col {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.ann-head {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.ann-title {
  font-family: "Outfit", sans-serif;
  font-size: clamp(1.4rem, 3vw, 2rem);
  font-weight: 800;
  line-height: 1.2;
  color: #053018; /* dark on light → contrast ≥ 4.5:1 (Req 13.1) */
  margin: 0;
  word-break: break-word;
}

.ann-date {
  margin: 0;
  font-size: 0.85rem;
  font-weight: 600;
  color: #475569; /* contrast ≥ 4.5:1 on white (Req 13.1) */
}

.ann-image-wrap {
  margin: 0;
  width: 100%;
  border-radius: 14px;
  overflow: hidden;
  background: #f1f5f9;
}

.ann-image {
  display: block;
  width: 100%;
  max-height: 360px;
  object-fit: cover;
}

.ann-content {
  font-size: 1rem;
  line-height: 1.7;
  color: #334155; /* contrast ≥ 4.5:1 on white (Req 13.1) */
  word-break: break-word;
}

.ann-content :deep(img) {
  max-width: 100%;
  height: auto;
}

.ann-content :deep(a) {
  color: #094a25;
  text-decoration: underline;
}

/* ---------- Loading ---------- */
.ann-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 2.5rem 1.5rem;
  color: #475569;
  font-weight: 600;
}

.ann-spinner {
  width: 22px;
  height: 22px;
  border: 3px solid rgba(9, 74, 37, 0.2);
  border-top-color: #094a25;
  border-radius: 50%;
  animation: ann-spin 0.9s linear infinite;
}

@keyframes ann-spin {
  to {
    transform: rotate(360deg);
  }
}

/* ---------- Error ---------- */
.ann-error {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 1.5rem 1.75rem;
  background: #fef2f2;
  border: 1px solid rgba(220, 38, 38, 0.25);
  border-left: 6px solid #dc2626;
  border-radius: 16px;
}

.ann-error-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #dc2626;
  color: #ffffff;
  font-weight: 800;
  flex-shrink: 0;
}

.ann-error-text {
  margin: 0;
  color: #991b1b; /* contrast ≥ 4.5:1 on light-red bg */
  font-weight: 600;
}

/* ---------- Empty (Shiny Pill) ---------- */
.ann-empty {
  display: flex;
  justify-content: center;
  padding: 2rem 1.5rem;
}

.ann-pill {
  position: relative;
  display: inline-block;
  padding: 0.9rem 2.25rem;
  border-radius: 999px;
  background: linear-gradient(135deg, #094a25 0%, #10b981 100%);
  color: #ffffff;
  font-family: "Outfit", sans-serif;
  font-weight: 700;
  font-size: 1.05rem;
  letter-spacing: 0.02em;
  overflow: hidden;
  box-shadow: 0 10px 24px -12px rgba(9, 74, 37, 0.5);
}

/* Shiny sheen sweep — cycle within 1–3s, loops while shown (Req 12.3) */
.ann-pill-shine::after {
  content: "";
  position: absolute;
  top: 0;
  left: -60%;
  width: 60%;
  height: 100%;
  background: linear-gradient(
    120deg,
    transparent 0%,
    rgba(255, 255, 255, 0.55) 50%,
    transparent 100%
  );
  transform: skewX(-20deg);
  animation: ann-sheen 2s linear infinite;
}

@keyframes ann-sheen {
  0% {
    left: -60%;
  }
  100% {
    left: 120%;
  }
}

/* Flicker Text — cycle 2–4s, opacity never below 60% (Req 12.1/12.2) */
.ann-flicker {
  animation: ann-flicker 3s ease-in-out infinite;
}

@keyframes ann-flicker {
  0%,
  100% {
    opacity: 1;
  }
  45% {
    opacity: 0.62;
  }
  55% {
    opacity: 0.68;
  }
}

/* ---------- Reduced motion (Req 12.4) ---------- */
@media (prefers-reduced-motion: reduce) {
  .ann-flicker,
  .ann-pill-shine::after,
  .ann-spinner {
    animation: none;
  }
  .ann-flicker {
    opacity: 1;
  }
  .ann-pill-shine::after {
    display: none;
  }
}

/* ---------- Responsive (Req 13.4) ---------- */
/* Tablet: 768–1023px keeps the two-column layout but tightens spacing. */
@media (max-width: 1023px) {
  .ann-card {
    gap: 1.25rem;
    padding: 1.5rem;
  }
  .ann-icon {
    width: 60px;
    height: 60px;
    font-size: 1.9rem;
  }
}

/* Mobile: 320–767px — stack icon above content, no horizontal overflow. */
@media (max-width: 767px) {
  .announcement-region {
    padding: 1.5rem 1rem;
  }
  .ann-card {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  .ann-icon-col {
    justify-content: flex-start;
  }
  .ann-image {
    max-height: 240px;
  }
}
</style>
