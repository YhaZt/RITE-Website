<template>
  <header class="masthead">
    <div class="masthead__grid" aria-hidden="true"></div>
    <div class="masthead__inner">
      <div class="masthead__lead">
        <p class="masthead__index">
          <span v-if="index" class="masthead__index-num">{{ index }}</span>
          <span class="masthead__index-rule" aria-hidden="true"></span>
          <span class="masthead__index-label">{{ eyebrow }}</span>
        </p>
        <h1 class="masthead__title">
          {{ title }}
          <em v-if="accent" class="masthead__accent">{{ accent }}</em>
        </h1>
      </div>

      <div class="masthead__aside">
        <p v-if="lede" class="masthead__lede">{{ lede }}</p>
        <slot />
      </div>
    </div>
  </header>
</template>

<script setup>
defineProps({
  index: { type: String, default: '' },
  eyebrow: { type: String, required: true },
  title: { type: String, required: true },
  accent: { type: String, default: '' },
  lede: { type: String, default: '' },
});
</script>

<style scoped>
.masthead {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  background: var(--rite-green-950);
  color: #ffffff;
  border-bottom: 1px solid var(--rule-light);
}

/* Fine vertical rules — the printed-grid signature used across the site. */
.masthead__grid {
  position: absolute;
  inset: 0;
  z-index: -1;
  background-image: linear-gradient(to right, rgba(255, 255, 255, 0.055) 1px, transparent 1px);
  background-size: clamp(64px, 11vw, 132px) 100%;
  -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.95), transparent 94%);
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.95), transparent 94%);
}

.masthead::after {
  content: "";
  position: absolute;
  z-index: -1;
  top: -45%;
  right: -6%;
  width: min(560px, 65vw);
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(215, 245, 127, 0.16), transparent 66%);
  filter: blur(12px);
  pointer-events: none;
}

.masthead__inner {
  max-width: var(--content-wide);
  margin-inline: auto;
  padding: clamp(2.75rem, 7vw, 5.5rem) var(--page-pad-x) clamp(2.25rem, 5vw, 3.5rem);
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 0.8fr);
  gap: clamp(1.5rem, 4vw, 4rem);
  align-items: end;
}

.masthead__index {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  margin: 0 0 clamp(1.1rem, 2.5vw, 1.75rem);
  font-family: var(--font-heading);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.6);
}

.masthead__index-num {
  font-family: var(--font-editorial);
  font-style: italic;
  font-size: 1rem;
  letter-spacing: 0;
  color: var(--accent-lime);
}

.masthead__index-rule {
  width: 34px;
  height: 1px;
  background: rgba(255, 255, 255, 0.28);
  flex: none;
}

.masthead__title {
  margin: 0;
  font-size: clamp(2.1rem, 5.4vw, 4.2rem);
  font-weight: 800;
  line-height: 0.98;
  letter-spacing: -0.042em;
  color: #ffffff;
  text-wrap: balance;
}

.masthead__accent {
  display: block;
  margin-top: 0.18em;
  font-family: var(--font-editorial);
  font-style: italic;
  font-weight: 400;
  letter-spacing: -0.015em;
  line-height: 1.05;
  color: var(--accent-lime);
}

.masthead__aside {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding-bottom: 0.35rem;
}

.masthead__lede {
  margin: 0;
  max-width: 44ch;
  font-size: var(--text-base);
  line-height: 1.75;
  color: rgba(255, 255, 255, 0.74);
}

@media (max-width: 900px) {
  .masthead__inner {
    grid-template-columns: minmax(0, 1fr);
    align-items: start;
  }

  .masthead__aside {
    padding-top: 1.5rem;
    border-top: 1px solid var(--rule-light);
  }
}
</style>
