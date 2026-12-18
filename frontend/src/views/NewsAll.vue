<template>
  <main id="main-content" tabindex="-1" class="ed-main">
    <PageHero
      index="06"
      eyebrow="Newsroom"
      title="News &"
      accent="updates"
      lede="Announcements, research results and institute milestones, filed as they are published."
    />

    <div class="filter-bar">
      <div class="ed-wrap filter-bar__inner">
        <p class="filter-bar__count">
          {{ filteredItems.length }} {{ filteredItems.length === 1 ? 'story' : 'stories' }} filed
        </p>

        <div class="filter-bar__controls">
          <label class="field">
            <span class="sr-only">Category</span>
            <select v-model="selectedCategory" class="field__control" @change="activeTab = 'latest'">
              <option value="">All categories</option>
              <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
            </select>
          </label>

          <label class="field">
            <span class="sr-only">Filter by tag</span>
            <input
              v-model="tagQuery"
              type="search"
              class="field__control"
              placeholder="Filter by tag"
            />
          </label>
        </div>
      </div>
    </div>

    <section class="ed-band">
      <div class="ed-wrap">
        <div v-if="loading" class="state">Loading news…</div>

        <div v-else-if="!filteredItems.length" class="state">
          <p class="ed-kicker">Nothing filed</p>
          <h2>No news found</h2>
          <p>Try clearing the filters or check back later.</p>
        </div>

        <template v-else>
          <div v-if="heroNews" class="lead">
            <article
              class="lead__story"
              role="link"
              tabindex="0"
              @click="viewNews(heroNews)"
              @keydown.enter="viewNews(heroNews)"
            >
              <div class="lead__media">
                <img v-if="heroNews.image" :src="img(heroNews.image)" :alt="heroNews.title" />
                <div v-else class="placeholder">No image</div>
              </div>

              <div class="lead__body">
                <span class="ed-tag">{{ heroNews.category || 'News' }}</span>
                <h2 class="lead__title">{{ heroNews.title }}</h2>
                <p class="lead__excerpt">{{ excerpt(heroNews.description) }}</p>
                <div class="ed-meta">
                  <span>{{ heroNews.date || '—' }}</span>
                  <span>Lead story</span>
                </div>
              </div>
            </article>

            <aside class="rail">
              <p class="ed-kicker">Also filed</p>

              <article
                v-for="(item, i) in sidebarItems"
                :key="item.id"
                class="rail__item"
                role="link"
                tabindex="0"
                @click="viewNews(item)"
                @keydown.enter="viewNews(item)"
              >
                <span class="rail__num">{{ String(i + 2).padStart(2, '0') }}</span>

                <div class="rail__body">
                  <span class="ed-tag ed-tag--quiet">{{ item.category || 'News' }}</span>
                  <h3 class="rail__title">{{ item.title }}</h3>
                  <span class="ed-meta">{{ item.date || '—' }}</span>
                </div>

                <div class="rail__thumb">
                  <img v-if="item.image" :src="img(item.image)" :alt="item.title" loading="lazy" />
                </div>
              </article>
            </aside>
          </div>

          <div class="tabs">
            <button
              v-for="tab in tabs"
              :key="tab.value"
              type="button"
              class="tab"
              :class="{ 'tab--active': activeTab === tab.value }"
              @click="activeTab = tab.value"
            >
              {{ tab.label }}
            </button>
            <span class="tabs__title">{{ sectionTitle }}</span>
          </div>

          <div v-if="gridItems.length" class="news-grid">
            <article
              v-for="item in gridItems"
              :key="item.id"
              class="news-card"
              role="link"
              tabindex="0"
              @click="viewNews(item)"
              @keydown.enter="viewNews(item)"
            >
              <div class="news-card__media">
                <img v-if="item.image" :src="img(item.image)" :alt="item.title" loading="lazy" />
                <div v-else class="placeholder">No image</div>
              </div>

              <div class="news-card__body">
                <span class="ed-tag ed-tag--quiet">{{ item.category || 'News' }}</span>
                <h3 class="news-card__title">{{ item.title }}</h3>
                <p class="news-card__text">{{ excerpt(item.description) }}</p>
                <span class="ed-meta">{{ item.date || '—' }}</span>
              </div>
            </article>
          </div>

          <p v-else class="end-note">No further stories in this view.</p>
        </template>
      </div>
    </section>
  </main>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { newsService } from '@/services/newsService';
import { resolveStorageUrl } from '@/services/mediaService';
import PageHero from '@/components/PageHero.vue';

const router = useRouter();
const loading = ref(true);
const items = ref([]);
const selectedCategory = ref('');
const tagQuery = ref('');
const activeTab = ref('latest');

const tabs = [
  { value: 'latest', label: 'Latest' },
  { value: 'oldest', label: 'Oldest' },
];

const img = (path) => resolveStorageUrl(path);

const excerpt = (html) => {
  const div = document.createElement('div');
  div.innerHTML = html || '';
  const text = (div.textContent || '').trim();
  return text.length > 140 ? `${text.slice(0, 140)}…` : text;
};

const parseDate = (item) => {
  if (item?.created_at) {
    const d = new Date(item.created_at);
    if (!Number.isNaN(d.getTime())) return d.getTime();
  }
  if (item?.date) {
    const d = new Date(item.date);
    if (!Number.isNaN(d.getTime())) return d.getTime();
  }
  return 0;
};

const categories = computed(() => {
  const set = new Set(items.value.map((i) => i.category).filter(Boolean));
  return [...set].sort();
});

const filteredItems = computed(() => {
  let list = [...items.value];
  if (selectedCategory.value) {
    list = list.filter((i) => i.category === selectedCategory.value);
  }
  const q = tagQuery.value.trim().toLowerCase();
  if (q) {
    list = list.filter((i) => String(i.tags || '').toLowerCase().includes(q));
  }
  list.sort((a, b) => {
    const diff = parseDate(b) - parseDate(a);
    return activeTab.value === 'oldest' ? -diff : diff;
  });
  return list;
});

const heroNews = computed(() => filteredItems.value[0] || null);
const sidebarItems = computed(() => filteredItems.value.slice(1, 5));
const gridItems = computed(() => filteredItems.value.slice(5));

const sectionTitle = computed(() =>
  activeTab.value === 'oldest' ? 'Archive' : 'Latest news'
);

const viewNews = (item) => {
  if (!item?.id) return;
  router.push({ name: 'NewsDetail', params: { id: item.id } });
};

onMounted(async () => {
  try {
    items.value = await newsService.getAll();
  } catch {
    items.value = [];
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.filter-bar {
  border-bottom: 1px solid var(--rule);
  background: var(--color-surface);
}

.filter-bar__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-block: 0.85rem;
}

.filter-bar__count {
  margin: 0;
  font-family: var(--font-editorial);
  font-style: italic;
  font-size: 1rem;
  color: var(--color-text-muted);
}

.filter-bar__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.field__control {
  min-height: 38px;
  padding: 0.4rem 0.75rem;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  font-size: var(--text-sm);
  color: var(--color-text);
}

.field__control:focus {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.14);
  outline: none;
}

.state {
  padding: clamp(2.5rem, 6vw, 4rem) 0;
  max-width: 48ch;
}

.state h2 {
  margin: 0 0 0.5rem;
  font-size: var(--text-xl);
}

.state p {
  margin: 0;
  color: var(--color-text-muted);
}

/* -------------------------------- Lead ---------------------------------- */
.lead {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(0, 0.75fr);
  gap: clamp(1.75rem, 4vw, 3.5rem);
  padding-bottom: clamp(1.75rem, 4vw, 3rem);
  border-bottom: 1px solid var(--rule);
}

.lead__story {
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.lead__media {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: var(--radius-md);
  background: var(--color-surface-muted);
}

.lead__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.lead__story:hover .lead__media img {
  transform: scale(1.03);
}

.lead__body {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  max-width: 62ch;
}

.lead__title {
  margin: 0;
  font-size: clamp(1.55rem, 3.2vw, 2.4rem);
  letter-spacing: -0.035em;
  line-height: 1.08;
  color: var(--color-heading);
}

.lead__story:hover .lead__title {
  color: var(--rite-green-600);
}

.lead__excerpt {
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--text-base);
  line-height: 1.7;
}

/* -------------------------------- Rail ---------------------------------- */
.rail {
  border-top: 1px solid var(--rule);
  padding-top: 1rem;
}

.rail__item {
  display: grid;
  grid-template-columns: 1.75rem minmax(0, 1fr) 64px;
  align-items: start;
  gap: 0.85rem;
  padding-block: 1rem;
  border-bottom: 1px solid var(--rule);
  cursor: pointer;
}

.rail__num {
  font-family: var(--font-editorial);
  font-style: italic;
  font-size: 0.9rem;
  color: var(--rite-green-600);
}

.rail__body {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}

.rail__title {
  margin: 0;
  font-size: 0.98rem;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.015em;
  color: var(--color-heading);
  transition: color var(--transition-base);
}

.rail__item:hover .rail__title {
  color: var(--rite-green-600);
}

.rail__thumb {
  width: 64px;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: var(--radius-xs);
  background: var(--color-surface-muted);
}

.rail__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* -------------------------------- Tabs ---------------------------------- */
.tabs {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  margin-top: clamp(1.75rem, 4vw, 2.75rem);
  margin-bottom: 1.5rem;
  padding-bottom: 0.6rem;
  border-bottom: 1px solid var(--rule);
}

.tab {
  border: 0;
  background: none;
  padding: 0;
  cursor: pointer;
  font-family: var(--font-heading);
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--color-text-subtle);
  border-bottom: 2px solid transparent;
  padding-bottom: 0.5rem;
  margin-bottom: -0.65rem;
}

.tab--active {
  color: var(--color-primary);
  border-bottom-color: var(--color-primary);
}

.tabs__title {
  margin-left: auto;
  font-family: var(--font-heading);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-text-subtle);
}

/* -------------------------------- Grid ---------------------------------- */
.news-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1px;
  background: var(--rule);
  border: 1px solid var(--rule);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.news-card {
  background: var(--color-surface);
  cursor: pointer;
  display: flex;
  flex-direction: column;
}

.news-card__media {
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--color-surface-muted);
}

.news-card__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.news-card:hover .news-card__media img {
  transform: scale(1.04);
}

.news-card__body {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  padding: 1.25rem 1.25rem 1.5rem;
  flex: 1;
}

.news-card__title {
  margin: 0;
  font-size: 1.05rem;
  line-height: 1.3;
  letter-spacing: -0.02em;
  color: var(--color-heading);
}

.news-card__text {
  margin: 0 0 0.5rem;
  font-size: var(--text-sm);
  line-height: 1.6;
  color: var(--color-text-muted);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.news-card__body .ed-meta {
  margin-top: auto;
}

.placeholder {
  width: 100%;
  height: 100%;
  min-height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-surface-muted);
  color: var(--color-text-subtle);
  font-size: var(--text-xs);
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.end-note {
  margin: 1.5rem 0 0;
  font-family: var(--font-editorial);
  font-style: italic;
  color: var(--color-text-subtle);
}

@media (max-width: 980px) {
  .lead {
    grid-template-columns: minmax(0, 1fr);
  }

  .news-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 620px) {
  .news-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .rail__thumb {
    width: 56px;
  }

  .filter-bar__controls {
    width: 100%;
  }

  .field__control {
    width: 100%;
    min-width: 0;
  }

  .filter-bar__controls .field {
    flex: 1 1 140px;
  }
}
</style>
