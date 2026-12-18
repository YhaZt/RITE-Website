<template>
  <main id="main-content" tabindex="-1" class="ed-main">
    <PageHero
      index="03"
      eyebrow="Innovation Division"
      title="Office of"
      accent="innovation"
      lede="The Office of Innovation drives institutional growth by accelerating technology innovation and transfer, building smart university systems, upskilling faculty, students and communities, and fostering entrepreneurship through incubation, mentorship and industry linkages."
    />

    <section class="ed-band">
      <div class="ed-wrap">
        <div class="ed-head">
          <div>
            <p class="ed-kicker">Framework</p>
            <h2 class="ed-head__title">Our innovation pillars</h2>
          </div>
          <p class="ed-head__note">Hover, tap or press Enter on a pillar to read its working definition.</p>
        </div>

        <div class="pillars">
          <div v-for="(p, i) in innovationPillars" :key="p.letter" class="pillar">
            <router-link v-if="p.link" :to="p.link" class="pillar__link">
              <div
                class="pillar__inner"
                :class="{ 'is-flipped': hovered === i || flipped.includes(i) }"
                @mouseenter="hovered = i"
                @mouseleave="hovered = null"
              >
                <div class="pillar__face pillar__front">
                  <span class="pillar__letter">{{ p.letter }}</span>
                  <p class="pillar__front-text">{{ p.front }}</p>
                </div>
                <div class="pillar__face pillar__back">
                  <p class="pillar__back-text">{{ p.back }}</p>
                  <span class="pillar__hint">Open office →</span>
                </div>
              </div>
            </router-link>

            <div
              v-else
              class="pillar__link"
              role="button"
              tabindex="0"
              :aria-pressed="flipped.includes(i)"
              @mouseenter="hovered = i"
              @mouseleave="hovered = null"
              @click="toggleFlip(i)"
              @keydown.enter.prevent="toggleFlip(i)"
              @keydown.space.prevent="toggleFlip(i)"
            >
              <div
                class="pillar__inner"
                :class="{ 'is-flipped': hovered === i || flipped.includes(i) }"
              >
                <div class="pillar__face pillar__front">
                  <span class="pillar__letter">{{ p.letter }}</span>
                  <p class="pillar__front-text">{{ p.front }}</p>
                </div>
                <div class="pillar__face pillar__back">
                  <p class="pillar__back-text">{{ p.back }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="ed-band ed-band--tight">
      <div class="ed-wrap">
        <div class="ed-head">
          <div>
            <p class="ed-kicker">Portfolio</p>
            <h2 class="ed-head__title">Key hubs &amp; systems</h2>
          </div>
          <p class="ed-head__note">Three delivery vehicles carry the pillars into practice.</p>
        </div>

        <div class="ed-lattice hubs">
          <router-link to="/technology-transfer" class="ed-cell hub">
            <span class="ed-cell__num">01</span>
            <h3 class="ed-cell__title">Technology Transfer &amp; Patent Unit</h3>
            <p class="ed-cell__text">
              Bridging research innovation and commercialisation through IP protection, patent filing,
              technology licensing and spin-off support.
            </p>
            <ul class="hub__tags">
              <li v-for="tag in ['IP Protection', 'Patents', 'Licensing']" :key="tag">{{ tag }}</li>
            </ul>
            <div class="ed-cell__foot">
              <span class="ed-arrow">Explore office <span class="ed-arrow__glyph" aria-hidden="true">→</span></span>
            </div>
          </router-link>

          <a
            href="https://www.minsuibibes.com"
            target="_blank"
            rel="noopener noreferrer"
            class="ed-cell hub"
          >
            <span class="ed-cell__num">02</span>
            <h3 class="ed-cell__title">MinSU I-BIBES</h3>
            <p class="ed-cell__text">
              Targeted innovation support bridging community-driven solutions with institutional
              resources through labs, field pilots and capacity-building workshops.
            </p>
            <ul class="hub__tags">
              <li v-for="tag in ['Community Labs', 'Field Pilots', 'Capacity Building']" :key="tag">{{ tag }}</li>
            </ul>
            <div class="ed-cell__foot">
              <span class="ed-arrow">Visit portal <span class="ed-arrow__glyph" aria-hidden="true">→</span></span>
            </div>
          </a>

          <router-link to="/innovation-hub" class="ed-cell hub">
            <span class="ed-cell__num">03</span>
            <h3 class="ed-cell__title">Innovation Hub</h3>
            <p class="ed-cell__text">
              A dedicated hub fostering entrepreneurship, technology development and collaborative
              partnerships to transform ideas into viable business solutions.
            </p>
            <ul class="hub__tags">
              <li v-for="tag in ['Incubation', 'Entrepreneurship', 'Partnerships']" :key="tag">{{ tag }}</li>
            </ul>
            <div class="ed-cell__foot">
              <span class="ed-arrow">Explore hub <span class="ed-arrow__glyph" aria-hidden="true">→</span></span>
            </div>
          </router-link>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref } from "vue";
import { innovationPillars } from "@/data/siteData";
import PageHero from "@/components/PageHero.vue";

const hovered = ref(null);
const flipped = ref([]);

const toggleFlip = (index) => {
  if (flipped.value.includes(index)) {
    flipped.value = flipped.value.filter((i) => i !== index);
  } else {
    flipped.value.push(index);
  }
};
</script>

<style scoped>
.pillars {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 1px;
  background: var(--rule);
  border: 1px solid var(--rule);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.pillar {
  background: var(--color-surface);
  min-width: 0;
}

.pillar__link {
  display: block;
  height: 224px;
  perspective: 1000px;
  text-decoration: none;
  color: inherit;
  outline-offset: -3px;
}

.pillar__inner {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
}

.pillar__inner.is-flipped {
  transform: rotateY(180deg);
}

.pillar__face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  padding: 1.5rem 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.pillar__front {
  background: var(--color-surface);
  justify-content: space-between;
}

.pillar__letter {
  font-family: var(--font-editorial);
  font-style: italic;
  font-size: 2.9rem;
  line-height: 0.9;
  color: var(--rite-green-600);
}

.pillar__front-text {
  margin: 0;
  font-family: var(--font-heading);
  font-size: 0.92rem;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.01em;
  color: var(--color-heading);
}

.pillar__back {
  background: var(--rite-green-950);
  color: #ffffff;
  transform: rotateY(180deg);
  justify-content: space-between;
}

.pillar__back-text {
  margin: 0;
  font-size: 0.82rem;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.85);
}

.pillar__hint {
  font-family: var(--font-heading);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--accent-lime);
}

.hubs {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.hub__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 0.9rem;
  list-style: none;
  margin: 0;
  padding: 0;
}

.hub__tags li {
  position: relative;
  font-family: var(--font-heading);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-text-subtle);
}

.hub__tags li + li::before {
  content: "";
  position: absolute;
  left: -0.55rem;
  top: 50%;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--color-border-strong);
  transform: translateY(-50%);
}

@media (max-width: 1080px) {
  .pillars {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 860px) {
  .hubs {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 700px) {
  .pillars {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .pillar__link {
    height: 200px;
  }
}

@media (max-width: 460px) {
  .pillars {
    grid-template-columns: minmax(0, 1fr);
  }

  .pillar__link {
    height: 180px;
  }
}
</style>
