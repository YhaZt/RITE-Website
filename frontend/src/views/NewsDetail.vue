<template>
  <main id="main-content" tabindex="-1" class="ed-main">
    <div class="crumbs">
      <div class="crumbs__inner">
        <button type="button" class="crumbs__back" @click="goBack">← Back</button>
        <nav class="crumbs__trail" aria-label="Breadcrumb">
          <router-link to="/">Home</router-link>
          <span aria-hidden="true">/</span>
          <router-link to="/news">News</router-link>
          <span aria-hidden="true">/</span>
          <span class="crumbs__current">{{ truncate(news?.title, 46) }}</span>
        </nav>
      </div>
    </div>

    <div v-if="loading" class="state-box">Loading article…</div>

    <div v-else-if="error" class="state-box">
      <p class="ed-kicker">Not found</p>
      <h1>Article not found</h1>
      <p>{{ error }}</p>
      <router-link to="/news" class="rite-btn rite-btn-secondary">Browse all news</router-link>
    </div>

    <div v-else-if="news" class="ed-wrap article-layout">
      <article class="article">
        <header class="article__header">
          <div class="ed-meta">
            <span class="ed-tag">{{ news.category || 'News' }}</span>
            <span>{{ news.date || '—' }}</span>
          </div>

          <h1 class="article__title">{{ news.title }}</h1>

          <ul v-if="tagList.length" class="article__tags">
            <li v-for="tag in tagList" :key="tag">{{ tag }}</li>
          </ul>
        </header>

        <figure v-if="news.image && !imgFailed" class="article__figure">
          <img :src="img(news.image)" :alt="news.title" @error="imgFailed = true" />
        </figure>
        <div v-else-if="news.image && imgFailed" class="article__figure article__figure--fallback" aria-hidden="true">
          <span>RITE</span>
        </div>

        <div class="article__body" v-html="news.description"></div>

        <p v-if="news.link" class="article__external">
          <a :href="news.link" target="_blank" rel="noopener noreferrer">Open external source →</a>
        </p>
      </article>

      <aside class="related">
        <p class="ed-kicker">More stories</p>

        <article
          v-for="item in related"
          :key="item.id"
          class="related__item"
          role="link"
          tabindex="0"
          @click="$router.push(`/news/${item.id}`)"
          @keydown.enter="$router.push(`/news/${item.id}`)"
        >
          <div class="related__thumb">
            <img v-if="item.image" :src="img(item.image)" :alt="item.title" loading="lazy" />
            <div v-else class="related__ph">News</div>
          </div>

          <div class="related__body">
            <span class="ed-tag ed-tag--quiet">{{ item.category || 'News' }}</span>
            <h3 class="related__title">{{ item.title }}</h3>
            <span class="ed-meta">{{ item.date || '—' }}</span>
          </div>
        </article>
      </aside>
    </div>
  </main>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { newsService } from '@/services/newsService';
import { resolveStorageUrl } from '@/services/mediaService';

const route = useRoute();
const router = useRouter();

const loading = ref(true);
const error = ref('');
const news = ref(null);
const allNews = ref([]);
const imgFailed = ref(false);

const img = (path) => resolveStorageUrl(path);
const truncate = (text, n) => {
  const t = text || '';
  return t.length > n ? `${t.slice(0, n)}…` : t;
};

const tagList = computed(() =>
  String(news.value?.tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
);

const related = computed(() =>
  allNews.value.filter((i) => i.id !== news.value?.id).slice(0, 5)
);

const goBack = () => {
  if (window.history.length > 1) router.back();
  else router.push('/news');
};

const load = async () => {
  loading.value = true;
  error.value = '';
  news.value = null;
  imgFailed.value = false;
  try {
    const id = route.params.id;
    const [item, list] = await Promise.all([
      newsService.get(id),
      newsService.getAll().catch(() => []),
    ]);
    news.value = item;
    allNews.value = list;
    if (item?.title) {
      document.title = `${item.title} | RITE — Mindoro State University`;
    }
  } catch {
    error.value = 'This news article could not be loaded.';
  } finally {
    loading.value = false;
  }
};

onMounted(load);
watch(() => route.params.id, load);
</script>

<style scoped>
.crumbs {
  border-bottom: 1px solid var(--rule);
  background: var(--color-surface);
}

.crumbs__inner {
  max-width: var(--content-max);
  margin-inline: auto;
  padding: 0.8rem var(--page-pad-x);
  display: flex;
  align-items: center;
  gap: 1.25rem;
  flex-wrap: wrap;
}

.crumbs__back {
  border: 0;
  background: none;
  padding: 0;
  cursor: pointer;
  font-family: var(--font-heading);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-primary);
}

.crumbs__trail {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
  font-size: var(--text-xs);
  color: var(--color-text-subtle);
}

.crumbs__trail a {
  color: var(--color-text-subtle);
  text-decoration: none;
}

.crumbs__trail a:hover {
  color: var(--color-primary);
  text-decoration: underline;
}

.crumbs__current {
  color: var(--color-text);
}

.state-box {
  max-width: 52ch;
  margin: clamp(3rem, 8vw, 6rem) auto;
  padding-inline: var(--page-pad-x);
  text-align: left;
}

.state-box h1 {
  margin: 0 0 0.5rem;
  font-size: var(--text-2xl);
}

.state-box p {
  margin: 0 0 1.5rem;
  color: var(--color-text-muted);
}

.article-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: clamp(2rem, 5vw, 4rem);
  align-items: start;
  padding-block: clamp(2rem, 5vw, 3.5rem);
}

.article__header {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--rule);
}

.article__title {
  margin: 0;
  font-size: clamp(1.85rem, 4vw, 3rem);
  line-height: 1.06;
  letter-spacing: -0.04em;
  color: var(--color-heading);
  text-wrap: balance;
}

.article__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1rem;
  list-style: none;
  margin: 0;
  padding: 0;
}

.article__tags li {
  font-family: var(--font-heading);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-text-subtle);
}

.article__figure {
  margin: 1.75rem 0;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--color-surface-muted);
}

.article__figure img {
  width: 100%;
  display: block;
  max-height: 440px;
  object-fit: cover;
}

.article__figure--fallback {
  aspect-ratio: 16 / 9;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--rite-green-950) 0%, var(--rite-green-700) 100%);
}

.article__figure--fallback span {
  font-family: var(--font-heading);
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: 0.25em;
  color: rgba(255, 255, 255, 0.9);
}

.article__body {
  color: var(--color-text);
  line-height: 1.8;
  font-size: clamp(1rem, 1.1vw, 1.08rem);
  max-width: 72ch;
}

.article__body :deep(h2),
.article__body :deep(h3) {
  margin: 2rem 0 0.75rem;
  letter-spacing: -0.02em;
  color: var(--color-heading);
}

.article__body :deep(p) {
  margin: 0 0 1.15em;
}

.article__body :deep(blockquote) {
  margin: 1.75rem 0;
  padding-left: 1.25rem;
  border-left: 3px solid var(--rite-green-600);
  font-family: var(--font-editorial);
  font-style: italic;
  font-size: 1.25rem;
  line-height: 1.5;
  color: var(--color-heading);
}

.article__body :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: var(--radius-sm);
}

.article__body :deep(.news-figure) {
  margin: 1.5rem 0;
}

.article__body :deep(.news-figure--left) {
  float: left;
  width: 46%;
  margin: 0.35rem 1.25rem 0.85rem 0;
}

.article__body :deep(.news-figure--right) {
  float: right;
  width: 46%;
  margin: 0.35rem 0 0.85rem 1.25rem;
}

.article__body :deep(.news-gallery) {
  display: grid;
  gap: 0.65rem;
  margin: 1.5rem 0;
  clear: both;
}

.article__body :deep(.news-gallery--cols-2) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.article__body :deep(.news-gallery--cols-3) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.article__body :deep(.news-gallery--cols-4) { grid-template-columns: repeat(4, minmax(0, 1fr)); }

.article__body :deep(.news-gallery img) {
  width: 100%;
  height: 170px;
  object-fit: cover;
  border-radius: var(--radius-xs);
}

.article__external {
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid var(--rule);
}

.article__external a {
  font-family: var(--font-heading);
  font-weight: 700;
  color: var(--color-primary);
}

/* ------------------------------ Related rail ----------------------------- */
.related {
  position: sticky;
  top: 96px;
  border-top: 1px solid var(--rule);
  padding-top: 1rem;
}

.related__item {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 0.75rem;
  padding-block: 1rem;
  border-bottom: 1px solid var(--rule);
  cursor: pointer;
}

.related__thumb {
  width: 72px;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: var(--radius-xs);
  background: var(--color-surface-muted);
}

.related__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.related__ph {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.65rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-text-subtle);
}

.related__body {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 0;
}

.related__title {
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.35;
  letter-spacing: -0.01em;
  color: var(--color-heading);
  transition: color var(--transition-base);
}

.related__item:hover .related__title {
  color: var(--rite-green-600);
}

@media (max-width: 940px) {
  .article-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .related {
    position: static;
    margin-top: 2rem;
  }
}
</style>
