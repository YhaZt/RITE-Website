<template>
  <main id="main-content" tabindex="-1" class="ed-main">
    <PageHero
      index="05"
      eyebrow="Compliance & standards"
      title="Research ethics &"
      accent="integrity"
      lede="Ensuring ethical, responsible, and transparent research practices across all academic divisions, scholarly activities, and institutional programmes."
    />

    <section class="ed-band">
      <div class="ed-wrap">
        <div class="ed-head">
          <div>
            <p class="ed-kicker">What we do</p>
            <h2 class="ed-head__title">Our focus areas</h2>
          </div>
          <p class="ed-head__note">
            Clearance, monitoring and continuing education for every study conducted under the institute.
          </p>
        </div>

        <div class="ed-lattice">
          <article v-for="(item, idx) in ethicsPrograms" :key="idx" class="ed-cell">
            <span class="ed-cell__num">{{ String(idx + 1).padStart(2, '0') }}</span>
            <h3 class="ed-cell__title">{{ item.title }}</h3>
            <p class="ed-cell__text">{{ item.desc }}</p>
          </article>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ethicsPrograms } from '@/data/siteData';
import PageHero from '@/components/PageHero.vue';
</script>

<style scoped>
.ed-lattice {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
}
</style>
