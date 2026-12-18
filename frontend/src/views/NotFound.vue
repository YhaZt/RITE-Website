<template>
  <main id="main-content" tabindex="-1" class="ed-main not-found">
    <div class="ed-wrap not-found__inner">
      <p class="ed-kicker">Error 404</p>

      <div class="not-found__row">
        <p class="not-found__code" aria-hidden="true">404</p>

        <div class="not-found__copy">
          <h1 class="not-found__title">This page is not on file.</h1>
          <p class="not-found__desc">
            The page you are looking for does not exist, has been moved, or requires permission to access.
          </p>

          <div class="not-found__actions">
            <router-link to="/" class="rite-btn rite-btn-primary">Return to homepage</router-link>
            <router-link to="/contact" class="rite-btn rite-btn-secondary">Contact support</router-link>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.not-found {
  flex: 1;
  display: flex;
  align-items: center;
}

.not-found__inner {
  padding-block: clamp(3rem, 9vw, 7rem);
}

.not-found__row {
  display: grid;
  grid-template-columns: minmax(0, 0.55fr) minmax(0, 1fr);
  align-items: center;
  gap: clamp(1.5rem, 5vw, 4rem);
  border-top: 1px solid var(--rule);
  padding-top: clamp(1.5rem, 4vw, 3rem);
}

.not-found__code {
  margin: 0;
  font-family: var(--font-editorial);
  font-style: italic;
  font-size: clamp(6rem, 20vw, 14rem);
  line-height: 0.8;
  letter-spacing: -0.04em;
  color: var(--rite-green-700);
}

.not-found__copy {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 52ch;
}

.not-found__title {
  margin: 0;
  font-size: var(--text-2xl);
  letter-spacing: -0.035em;
}

.not-found__desc {
  margin: 0;
  color: var(--color-text-muted);
  line-height: 1.75;
}

.not-found__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 0.75rem;
}

@media (max-width: 700px) {
  .not-found__row {
    grid-template-columns: minmax(0, 1fr);
  }

  .not-found__code {
    font-size: clamp(5rem, 30vw, 9rem);
  }
}
</style>
