<template>
  <main id="main-content" tabindex="-1" class="ed-main">
    <PageHero
      index="03"
      eyebrow="Innovation Division"
      title="Innovation"
      accent="hub"
      lede="The Innovation Hub is the institutional engine for research translation, entrepreneurship, and community impact. It coordinates multiple initiatives and sub-hubs to accelerate the development and deployment of innovations that drive societal and economic growth."
    />

    <section class="ed-band">
      <div class="ed-wrap">
        <div class="ed-head">
          <div>
            <p class="ed-kicker">Portfolio</p>
            <h2 class="ed-head__title">Key initiatives &amp; sub-hubs</h2>
          </div>
          <p class="ed-head__note">
            Each sub-hub runs its own programme; select one to read the full brief.
          </p>
        </div>

        <div class="ed-lattice initiative-lattice">
          <router-link
            v-for="(initiative, index) in innovationHubInitiatives"
            :key="index"
            :to="initiative.path"
            class="ed-cell initiative"
          >
            <span class="ed-cell__num">{{ String(index + 1).padStart(2, '0') }}</span>
            <h3 class="ed-cell__title">{{ initiative.title }}</h3>
            <p class="ed-cell__text">{{ initiative.description }}</p>

            <ul class="initiative__features">
              <li v-for="(feature, i) in initiative.features" :key="i">{{ feature }}</li>
            </ul>

            <div class="ed-cell__foot">
              <span class="ed-arrow">
                Learn more <span class="ed-arrow__glyph" aria-hidden="true">→</span>
              </span>
            </div>
          </router-link>
        </div>
      </div>
    </section>

    <section class="ed-band ed-band--paper why-band">
      <div class="ed-wrap">
        <div class="ed-head">
          <div>
            <p class="ed-kicker">Rationale</p>
            <h2 class="ed-head__title">Why the Innovation Hub?</h2>
          </div>
        </div>

        <div class="ed-lattice ed-lattice--4">
          <div
            v-for="(item, i) in [
              { title: 'Accelerated Translation', desc: 'Bridge research to real-world application' },
              { title: 'Economic Growth', desc: 'Create scalable business opportunities' },
              { title: 'Community Impact', desc: 'Solve pressing local and regional challenges' },
              { title: 'Talent Development', desc: 'Build entrepreneurial and innovation skills' },
            ]"
            :key="i"
            class="ed-cell why-cell"
          >
            <span class="ed-cell__num">{{ String(i + 1).padStart(2, '0') }}</span>
            <h3 class="ed-cell__title">{{ item.title }}</h3>
            <p class="ed-cell__text">{{ item.desc }}</p>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { innovationHubInitiatives } from '@/data/siteData';
import PageHero from '@/components/PageHero.vue';
</script>

<style scoped>
.initiative-lattice {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.initiative__features {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1.1rem;
  list-style: none;
  margin: 0;
  padding: 0;
}

.initiative__features li {
  position: relative;
  font-family: var(--font-heading);
  font-size: var(--text-xs);
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-text-subtle);
}

.initiative__features li + li::before {
  content: "";
  position: absolute;
  left: -0.6rem;
  top: 50%;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--color-border-strong);
  transform: translateY(-50%);
}

.why-band {
  border-top: 1px solid var(--rule);
}

.why-cell {
  background: var(--color-surface-muted);
}

.why-cell:hover {
  background: var(--color-surface);
}

@media (max-width: 760px) {
  .initiative-lattice {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
