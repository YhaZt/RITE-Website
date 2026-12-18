<template>
  <main id="main-content" tabindex="-1" class="ed-main">
    <PageHero
      index="02"
      eyebrow="Centres of inquiry"
      title="Nine specialised"
      accent="research centres"
      lede="Advancing regional development and scientific discovery through specialised academic and applied research investigations."
    />

    <section class="ed-band">
      <div class="ed-wrap">
        <div class="ed-head">
          <div>
            <p class="ed-kicker">Directory</p>
            <h2 class="ed-head__title">Research centres</h2>
          </div>
          <p class="ed-head__note">
            Each centre convenes faculty, staff and partners around one regional problem.
          </p>
        </div>

        <div class="center-list">
          <router-link
            v-for="(center, idx) in centers"
            :key="idx"
            :to="center.link"
            class="center-row"
          >
            <span class="center-row__num">{{ String(idx + 1).padStart(2, '0') }}</span>

            <span class="center-row__thumb">
              <img :src="center.img" :alt="center.title" loading="lazy" />
            </span>

            <span class="center-row__body">
              <span class="center-row__title">{{ center.title }}</span>
              <span class="center-row__desc">{{ center.desc }}</span>
            </span>

            <span class="center-row__arrow" aria-hidden="true">→</span>
          </router-link>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { centerService } from '@/services/centerService';
import PageHero from '@/components/PageHero.vue';

const staticCenters = [
  { title: 'Mindoro Development and Studies Center', desc: 'Researching socio-economic, environmental, and cultural developments in the Mindoro region.', img: '/development.png', link: '/centers/mindoro-development', icon: '•' },
  { title: 'Center for Digital Innovation, Cybersecurity & Emerging Technologies', desc: 'Advancing digital transformation, cryptography, and emerging computing networks.', img: '/digital.png', link: '/centers/digital-innovation', icon: '•' },
  { title: 'Center for Environmental Studies', desc: 'Dedicated to local biodiversity conservation, sustainability, and ecosystem protection.', img: '/environmental.png', link: '/centers/environmental-studies', icon: '•' },
  { title: 'Fisheries Research and Development Center', desc: 'Advancing marine science, aquaculture, and sustainable coastal fishing technologies.', img: '/fisheries.png', link: '/centers/fisheries-research', icon: '•' },
  { title: 'MIMAROPA Food Innovation Center', desc: 'Focusing on regional nutrition, food safety, and post-harvest agricultural innovations.', img: '/food.png', link: '/centers/mimaropa-food', icon: '•' },
  { title: 'Center for Island Education and Sustainability', desc: 'Specialized educational research regarding unique island geographies and ecologies.', img: '/island.png', link: '/centers/island-education', icon: '•' },
  { title: 'Center for Peace, Criminology, and Law Enforcement Studies', desc: 'Socio-political research into regional conflict resolution, security, and crime reduction models.', img: '/peace.png', link: '/centers/peace-criminology', icon: '•' },
  { title: 'Center for Smart Agriculture and Biosystems Innovation', desc: 'Integrating smart IoT sensors, automation, and AI robotics into farming systems.', img: '/smart.png', link: '/centers/smart-agriculture', icon: '•' },
  { title: 'Natural Textile Fiber Innovation Center', desc: 'Pioneering natural fiber extraction, textile processing, and sustainable garment engineering.', img: '/textile.png', link: '/centers/textile-fiber', icon: '•' },
];

const centers = ref(staticCenters);

onMounted(async () => {
  try {
    const apiCenters = await centerService.getAll();
    if (apiCenters && apiCenters.length > 0) {
      centers.value = apiCenters.map((c) => {
        const match = staticCenters.find((s) => s.link.includes(c.slug));
        return {
          title: c.name,
          desc: c.description || '',
          img: c.image || (match ? match.img : '/development.png'),
          link: `/centers/${c.slug}`,
          icon: '•',
        };
      });
    }
  } catch (e) {
    console.warn('Using static centers fallback', e);
  }
});
</script>

<style scoped>
.center-list {
  border-top: 1px solid var(--rule);
}

.center-row {
  display: grid;
  grid-template-columns: 2.75rem 148px minmax(0, 1fr) 2rem;
  align-items: center;
  gap: clamp(1rem, 2.5vw, 2rem);
  padding-block: 1.35rem;
  border-bottom: 1px solid var(--rule);
  text-decoration: none;
  color: inherit;
  transition: background-color var(--transition-base);
}

.center-row:hover {
  background: var(--color-surface);
}

.center-row__num {
  font-family: var(--font-editorial);
  font-style: italic;
  font-size: 1rem;
  color: var(--rite-green-600);
}

.center-row__thumb {
  display: block;
  width: 148px;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-radius: var(--radius-xs);
  background: var(--color-surface-muted);
}

.center-row__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.center-row:hover .center-row__thumb img {
  transform: scale(1.06);
}

.center-row__body {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  min-width: 0;
}

.center-row__title {
  font-family: var(--font-heading);
  font-size: clamp(1.02rem, 1.6vw, 1.22rem);
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.02em;
  color: var(--color-heading);
  transition: color var(--transition-base);
  text-wrap: balance;
}

.center-row:hover .center-row__title {
  color: var(--rite-green-600);
}

.center-row__desc {
  font-size: var(--text-sm);
  line-height: 1.6;
  color: var(--color-text-muted);
  max-width: 68ch;
}

.center-row__arrow {
  justify-self: end;
  font-size: 1.1rem;
  color: var(--color-text-subtle);
  transition: transform var(--transition-base), color var(--transition-base);
}

.center-row:hover .center-row__arrow {
  transform: translateX(5px);
  color: var(--color-primary);
}

@media (max-width: 860px) {
  .center-row {
    grid-template-columns: 2.25rem 112px minmax(0, 1fr) 1.5rem;
    gap: 0.9rem;
    padding-block: 1.15rem;
  }

  .center-row__thumb {
    width: 112px;
  }
}

@media (max-width: 560px) {
  .center-row {
    grid-template-columns: 1.75rem minmax(0, 1fr) 1.25rem;
  }

  .center-row__thumb {
    display: none;
  }

  .center-row__desc {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
}
</style>
