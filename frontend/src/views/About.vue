<template>
  <main id="main-content" tabindex="-1" class="ed-main">
    <PageHero
      index="00"
      eyebrow="The institute"
      title="Advancing knowledge,"
      accent="fostering innovation"
      :lede="aboutContent.hero.description"
    />

    <section class="ed-band">
      <div class="ed-wrap">
        <div class="ed-split">
          <div class="statement">
            <p class="ed-kicker">Mission</p>
            <p class="statement__text">{{ aboutContent.mission }}</p>
          </div>
          <div class="statement">
            <p class="ed-kicker">Vision</p>
            <p class="statement__text">{{ aboutContent.vision }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="ed-band ed-band--tight">
      <div class="ed-wrap">
        <div class="ed-head">
          <div>
            <p class="ed-kicker">Philosophy</p>
            <h2 class="ed-head__title">Our core values</h2>
          </div>
          <p class="ed-head__note">
            Four commitments governing how the institute commissions, reviews and shares its research.
          </p>
        </div>

        <div class="ed-lattice ed-lattice--4">
          <article v-for="(val, idx) in aboutContent.coreValues" :key="val.label" class="ed-cell">
            <span class="ed-cell__num">{{ String(idx + 1).padStart(2, '0') }}</span>
            <h3 class="ed-cell__title">{{ val.label }}</h3>
            <p class="ed-cell__text">{{ getCoreValueDesc(val.label) }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="ed-band ed-band--tight">
      <div class="ed-wrap">
        <div class="ed-head">
          <div>
            <p class="ed-kicker">Structure</p>
            <h2 class="ed-head__title">Organisational chart</h2>
          </div>
          <p class="ed-head__note">Reporting lines across the research, innovation and extension divisions.</p>
        </div>

        <OrganizationalChart />
      </div>
    </section>

    <section class="ed-band ed-band--paper">
      <div class="ed-wrap">
        <div class="ed-head">
          <div>
            <p class="ed-kicker">Collaboration</p>
            <h2 class="ed-head__title">RITE ecosystem directory</h2>
          </div>
          <p class="ed-head__note">
            Explore and search our network of local, national and international partners.
          </p>
        </div>

        <div class="toolbar">
          <div class="search">
            <svg viewBox="0 0 24 24" width="17" height="17" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              v-model="searchQuery"
              type="search"
              class="search__field"
              placeholder="Search partners by name"
              aria-label="Search partners by name"
            />
            <button v-if="searchQuery" type="button" class="search__clear" aria-label="Clear search" @click="searchQuery = ''">✕</button>
          </div>

          <div class="filters" role="group" aria-label="Filter partners by category">
            <button
              v-for="cat in categories"
              :key="cat.value"
              type="button"
              class="filter"
              :class="{ 'filter--active': activeCategory === cat.value }"
              @click="activeCategory = cat.value"
            >
              {{ cat.label }}
            </button>
          </div>
        </div>

        <transition-group name="grid-fade" tag="div" class="partner-lattice">
          <div v-for="partner in paginatedPartners" :key="partner.name" class="partner">
            <component
              :is="partner.link ? 'a' : 'div'"
              v-bind="partner.link ? { href: partner.link, target: '_blank', rel: 'noopener noreferrer' } : {}"
              class="partner__inner"
            >
              <div class="partner__logo" :style="getLogoBoxStyle(partner)">
                <img
                  v-if="!failedLogos[partner.name]"
                  :src="partner.logo"
                  :alt="`${partner.name} logo`"
                  loading="lazy"
                  class="partner__logo-img"
                  :style="getImageStyle(partner)"
                  @error="onLogoError(partner.name)"
                />
                <div v-else class="partner__fallback">{{ getInitials(partner.name) }}</div>
              </div>
              <h4 class="partner__name">{{ partner.name }}</h4>
            </component>
          </div>
        </transition-group>

        <div v-if="totalPages > 1" class="pager">
          <button type="button" :disabled="currentPage === 1" class="pager__btn" @click="currentPage--">← Prev</button>
          <span class="pager__info">
            Page {{ currentPage }} of {{ totalPages }} · {{ filteredPartners.length }} partners
          </span>
          <button type="button" :disabled="currentPage === totalPages" class="pager__btn" @click="currentPage++">Next →</button>
        </div>

        <div v-if="filteredPartners.length === 0" class="empty">
          <p class="ed-kicker">No results</p>
          <h3>No partners found</h3>
          <p>Nothing matches “{{ searchQuery }}”. Try resetting the filters.</p>
          <button type="button" class="rite-btn rite-btn-secondary" @click="resetFilters">Reset filters</button>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { aboutContent, ecosystemPartners as staticPartners } from "@/data/siteData";
import { ecosystemService } from "@/services/ecosystemService";
import OrganizationalChart from "@/components/OrganizationalChart.vue";
import PageHero from "@/components/PageHero.vue";

const searchQuery = ref("");
const activeCategory = ref("all");
const failedLogos = ref({});
const dynamicPartners = ref(staticPartners);

const currentPage = ref(1);
const itemsPerPage = ref(12);

onMounted(async () => {
  try {
    const apiPartners = await ecosystemService.getAll();
    if (apiPartners && apiPartners.length > 0) {
      dynamicPartners.value = apiPartners.map(p => ({
        name: p.title,
        link: p.link,
        logo: p.image || '',
        category: p.category || 'all'
      }));
    }
  } catch (e) {
    console.warn("Using static ecosystem fallback", e);
  }
});

const categories = [
  { label: "All Partners", value: "all" },
  { label: "Government & DOST", value: "gov" },
  { label: "Universities & Academia", value: "academic" },
  { label: "LGUs & Local Communities", value: "local" },
];

const getCoreValueDesc = (label) => {
  const descs = {
    Integrity: "Upholding the highest standard of professional ethics, accountability, honesty, and transparency in all undertakings.",
    Collaboration: "Fostering team spirit, interdisciplinary cooperation, and strong partnerships to achieve shared goals.",
    Excellence: "Striving for the highest quality and continuous improvement in research, extension, and academic outcomes.",
    Service: "Dedication to serving our communities, resolving regional challenges, and driving inclusive sustainable growth."
  };
  return descs[label] || "";
};

const onLogoError = (name) => {
  failedLogos.value[name] = true;
};

const getInitials = (name) => {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};

const filteredPartners = computed(() => {
  return dynamicPartners.value.filter((partner) => {
    // 1. Filter by search query
    const matchesSearch = partner.name.toLowerCase().includes(searchQuery.value.toLowerCase());

    // 2. Filter by category
    let matchesCategory = true;
    const name = partner.name.toLowerCase();

    if (activeCategory.value === "gov") {
      matchesCategory = name.includes("dost") || name.includes("department of science") || name.includes("department of agriculture") || name.includes("national research") || name.includes("deped") || name.includes("denr") || name.includes("psa") || name.includes("philippine statistics") || name.includes("ncip");
    } else if (activeCategory.value === "academic") {
      matchesCategory = name.includes("university") || name.includes("college") || name.includes("school") || name.includes("academy") || name.includes("institute");
    } else if (activeCategory.value === "local") {
      matchesCategory = name.includes("lgu") || name.includes("barangay") || name.includes("brgy") || name.includes("samahan") || name.includes("association") || name.includes("foundation") || name.includes("cooperative") || name.includes("volunteers") || name.includes("community");
    }

    return matchesSearch && matchesCategory;
  });
});

const totalPages = computed(() => Math.ceil(filteredPartners.value.length / itemsPerPage.value) || 1);

const paginatedPartners = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value;
  return filteredPartners.value.slice(start, start + itemsPerPage.value);
});

// A filter change can leave the reader on a page that no longer exists.
watch([searchQuery, activeCategory], () => {
  currentPage.value = 1;
});

const resetFilters = () => {
  searchQuery.value = "";
  activeCategory.value = "all";
  currentPage.value = 1;
};

const getLogoBoxStyle = (partner) => {
  const isDostMimaropa = partner.name === "DEPARTMENT OF SCIENCE AND TECHNOLOGY – MIMAROPA";
  const isDostMimaropaPgom = partner.name === "DEPARTMENT OF SCIENCE AND TECHNOLOGY-MIMAROPA, Provincial Government of Oriental Mindoro (PGOM)";
  const isNuSportsAcademy = partner.name === "National University Sports Academy, Inc";
  const isPhivolcs = partner.name === "DEPARTMENT OF SCIENCE AND TECHNOLOGY – PHILIPPINE INSTITUTE OF VOLCANOLOGY AND SEISMOLOGY";

  let background = "#f8faf7";
  if (isDostMimaropa || isDostMimaropaPgom) background = "#0f2341";
  else if (isNuSportsAcademy) background = "#3b4998";
  else if (isPhivolcs) background = "#ffffff";

  return {
    background,
    cursor: partner.link ? "pointer" : "default",
  };
};

const getImageStyle = (partner) => {
  const name = partner.name;
  const isVnua = name === "Vietnam National University of Agriculture";
  const isUm = name === "Universiti Malaya";
  const isSiu = name === "Shinawatra University";
  const isNrcp = name === "National Research Council of the Philippines";
  const isDa = name === "Department of Agriculture";
  const isDaMimaropa = name === "Department of Agriculture-Regional Field Office-MIMAROPA";
  const isDaBar = name === "Department of Agriculture-Bureau of Agricultural Research (DA-BAR)";
  const isDostMimaropa = name === "DEPARTMENT OF SCIENCE AND TECHNOLOGY – MIMAROPA";
  const isDostMimaropaPgom = name === "DEPARTMENT OF SCIENCE AND TECHNOLOGY-MIMAROPA, Provincial Government of Oriental Mindoro (PGOM)";
  const isNuSportsAcademy = name === "National University Sports Academy, Inc";
  const isPhivolcs = name === "DEPARTMENT OF SCIENCE AND TECHNOLOGY – PHILIPPINE INSTITUTE OF VOLCANOLOGY AND SEISMOLOGY";

  if (isVnua) {
    return { width: "70px", height: "70px", objectFit: "cover", borderRadius: "50%" };
  } else if (isUm) {
    return { width: "80px", height: "80px", objectFit: "cover", borderRadius: "10px" };
  } else if (isSiu || isNrcp) {
    return { width: "76px", height: "76px", objectFit: "contain" };
  } else if (isDa || isDaMimaropa || isDaBar || isDostMimaropa || isPhivolcs || isNuSportsAcademy) {
    return { width: "100%", height: "100%", objectFit: "contain" };
  } else if (isDostMimaropaPgom) {
    return { width: "76px", height: "76px", objectFit: "cover", borderRadius: "8px" };
  } else {
    return { width: "100%", height: "100%", objectFit: "contain" };
  }
};
</script>

<style scoped>
.statement__text {
  margin: 0;
  font-family: var(--font-heading);
  font-size: var(--text-lg);
  font-weight: 500;
  line-height: 1.55;
  letter-spacing: -0.015em;
  color: var(--color-heading);
  text-wrap: pretty;
}

/* ------------------------------- Directory ------------------------------ */
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
  margin-bottom: 1.75rem;
}

.search {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex: 1 1 280px;
  max-width: 420px;
  border-bottom: 1px solid var(--color-border-strong);
  color: var(--color-text-subtle);
}

.search__field {
  width: 100%;
  border: 0;
  background: transparent;
  padding: 0.6rem 0;
  font-size: var(--text-sm);
  outline: none;
}

.search:focus-within {
  border-bottom-color: var(--color-primary);
  color: var(--color-primary);
}

.search__clear {
  border: 0;
  background: none;
  cursor: pointer;
  font-size: 0.8rem;
  color: var(--color-text-subtle);
  padding: 0.25rem;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 1.25rem;
}

.filter {
  border: 0;
  background: none;
  padding: 0.35rem 0;
  cursor: pointer;
  font-family: var(--font-heading);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-text-subtle);
  border-bottom: 1px solid transparent;
  transition: color var(--transition-base), border-color var(--transition-base);
}

.filter:hover {
  color: var(--color-heading);
}

.filter--active {
  color: var(--color-primary);
  border-bottom-color: var(--color-primary);
}

.partner-lattice {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
  gap: 1px;
  background: var(--rule);
  border: 1px solid var(--rule);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.partner {
  background: var(--color-surface);
  min-width: 0;
}

.partner__inner {
  display: flex;
  flex-direction: column;
  height: 100%;
  text-decoration: none;
  color: inherit;
}

.partner__logo {
  height: 108px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  border-bottom: 1px solid var(--rule);
  transition: background-color var(--transition-base);
}

.partner__logo-img {
  max-width: 100%;
  max-height: 100%;
  transition: transform var(--transition-base);
}

.partner:hover .partner__logo-img {
  transform: scale(1.04);
}

.partner__fallback {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-sm);
  background: var(--color-primary);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-heading);
  font-weight: 800;
  font-size: 1.15rem;
}

.partner__name {
  margin: 0;
  padding: 1rem 1.1rem 1.15rem;
  font-family: var(--font-heading);
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1.45;
  text-align: left;
  color: var(--color-heading);
  text-transform: uppercase;
  overflow-wrap: break-word;
  flex: 1;
}

.pager {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid var(--rule);
}

.pager__btn {
  border: 1px solid var(--color-border-strong);
  background: var(--color-surface);
  color: var(--color-primary);
  font-family: var(--font-heading);
  font-weight: 700;
  font-size: var(--text-sm);
  padding: 0.55rem 1.1rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: border-color var(--transition-base), background-color var(--transition-base);
}

.pager__btn:hover:not(:disabled) {
  border-color: var(--color-primary);
  background: var(--color-surface-muted);
}

.pager__btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.pager__info {
  font-family: var(--font-heading);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-text-subtle);
}

.empty {
  padding: clamp(2.5rem, 6vw, 4.5rem) 0;
  max-width: 46ch;
}

.empty h3 {
  margin: 0 0 0.5rem;
  font-size: var(--text-xl);
}

.empty p {
  margin: 0 0 1.5rem;
  color: var(--color-text-muted);
}

.grid-fade-enter-active,
.grid-fade-leave-active {
  transition: opacity 0.2s ease;
}

.grid-fade-enter-from,
.grid-fade-leave-to {
  opacity: 0;
}
</style>
