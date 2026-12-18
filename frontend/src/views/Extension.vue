<template>
  <main id="main-content" tabindex="-1" class="ed-main">
    <PageHero
      index="04"
      eyebrow="Outreach & development"
      title="Extension &"
      accent="community services"
      lede="Bringing research-based solutions and technological innovations directly to communities and regional stakeholders through outreach, capacity building, and collaborative partnerships."
    />

    <section class="ed-band">
      <div class="ed-wrap">
        <div class="ed-head">
          <div>
            <p class="ed-kicker">What we do</p>
            <h2 class="ed-head__title">Extension programmes</h2>
          </div>
          <p class="ed-head__note">
            {{ extensionPrograms.length }} ongoing programme streams linking campus research to barangay-level needs.
          </p>
        </div>

        <div class="ed-lattice">
          <article v-for="(program, idx) in extensionPrograms" :key="idx" class="ed-cell">
            <span class="ed-cell__num">{{ String(idx + 1).padStart(2, '0') }}</span>
            <h3 class="ed-cell__title">{{ program.title }}</h3>
            <p class="ed-cell__text">{{ program.desc }}</p>
          </article>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { extensionPrograms } from '@/data/siteData';
import PageHero from '@/components/PageHero.vue';
</script>

<style scoped>
.ed-lattice {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
}
</style>
