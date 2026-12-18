<template>
  <main id="main-content" tabindex="-1" class="ed-main">
    <PageHero
      index="01"
      eyebrow="Research Division"
      title="Research &"
      accent="publication services"
      lede="We provide comprehensive assistance to researchers from proposal development to publication, ensuring quality, ethical integrity, and regional impact at every stage."
    />

    <section class="ed-band">
      <div class="ed-wrap">
        <div class="ed-head">
          <div>
            <p class="ed-kicker">What we offer</p>
            <h2 class="ed-head__title">Our specialised services</h2>
          </div>
          <p class="ed-head__note">
            {{ researchServices.length }} service desks cover the research lifecycle — from the first
            proposal draft to the printed journal.
          </p>
        </div>

        <div class="ed-lattice">
          <article v-for="(service, idx) in researchServices" :key="idx" class="ed-cell">
            <span class="ed-cell__num">{{ String(idx + 1).padStart(2, '0') }}</span>
            <h3 class="ed-cell__title">{{ service.title }}</h3>
            <p class="ed-cell__text">{{ service.desc }}</p>
          </article>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { researchServices } from '@/data/siteData';
import PageHero from '@/components/PageHero.vue';
</script>

<style scoped>
.ed-lattice {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
}
</style>
