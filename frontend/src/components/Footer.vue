<template>
  <footer class="site-footer">
    <div class="footer-glow" aria-hidden="true"></div>

    <div class="footer-inner">
      <div class="footer-brand">
        <p class="footer-kicker">Mindoro State University</p>
        <p class="footer-wordmark" aria-hidden="true">RITE<span>.</span></p>
        <p class="footer-mission">
          Research, Innovation, Technology &amp; Extension — turning inquiry into
          measurable impact for Mindoro and the MIMAROPA region.
        </p>
        <router-link to="/contact" class="footer-cta">
          Talk to the office
          <span aria-hidden="true">→</span>
        </router-link>
      </div>

      <nav class="footer-cols" aria-label="Footer">
        <div class="footer-col">
          <h3 class="footer-heading">Explore</h3>
          <ul class="footer-list">
            <li><router-link to="/" class="footer-link">Home</router-link></li>
            <li><router-link to="/about" class="footer-link">About RITE</router-link></li>
            <li><router-link to="/research" class="footer-link">Research &amp; Publications</router-link></li>
            <li><router-link to="/innovation" class="footer-link">Innovation</router-link></li>
            <li><router-link to="/centers" class="footer-link">Research Centers</router-link></li>
            <li><router-link to="/news" class="footer-link">News &amp; Events</router-link></li>
          </ul>
        </div>

        <div class="footer-col">
          <h3 class="footer-heading">Units</h3>
          <ul class="footer-list">
            <li><router-link to="/research-unit" class="footer-link">Research Unit</router-link></li>
            <li><router-link to="/publication-and-printing" class="footer-link">Publication &amp; Printing</router-link></li>
            <li><router-link to="/technology-transfer" class="footer-link">Tech Transfer &amp; Patents</router-link></li>
            <li><router-link to="/innovation-hub" class="footer-link">Innovation Hub</router-link></li>
            <li><router-link to="/bukid-hub" class="footer-link">BUKID Hub</router-link></li>
            <li><router-link to="/ethics" class="footer-link">Research Ethics</router-link></li>
          </ul>
        </div>

        <div class="footer-col">
          <h3 class="footer-heading">Contact</h3>
          <ul class="footer-list footer-list--contact">
            <li>
              <a :href="`mailto:${contactInfo.email}`" class="footer-link footer-link--contact">
                <svg class="footer-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
                {{ contactInfo.email }}
              </a>
            </li>
            <li>
              <a :href="`tel:${contactInfo.phone}`" class="footer-link footer-link--contact">
                <svg class="footer-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
                  <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
                </svg>
                {{ contactInfo.phone }}
              </a>
            </li>
            <li>
              <span class="footer-link footer-link--contact footer-link--static">
                <svg class="footer-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
                  <path d="M21 10c0 6.5-9 13-9 13S3 16.5 3 10a9 9 0 0 1 18 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                {{ contactInfo.location }}
              </span>
            </li>
          </ul>
          <router-link to="/login" class="footer-admin">Admin access</router-link>
        </div>
      </nav>
    </div>

    <div class="footer-bottom">
      <p class="footer-legal">
        &copy; {{ currentYear }} Mindoro State University — RITE. All rights reserved.
      </p>
      <p class="footer-signature">Research · Innovation · Technology · Extension</p>
      <button type="button" class="footer-top-btn" @click="scrollToTop">
        Back to top
        <span aria-hidden="true">↑</span>
      </button>
    </div>
  </footer>
</template>

<script setup>
import { computed } from "vue";
import { contactInfo } from "@/data/siteData";

const currentYear = computed(() => new Date().getFullYear());

const scrollToTop = () => {
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
};
</script>

<style scoped>
.site-footer {
  position: relative;
  margin-top: auto;
  overflow: hidden;
  background: #04240f;
  color: #e8f2ea;
  font-family: var(--font-body);
}

/* Hairline grid + mint glow, both purely decorative */
.site-footer::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.045) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.045) 1px, transparent 1px);
  background-size: 88px 88px;
  pointer-events: none;
}

.footer-glow {
  position: absolute;
  top: -220px;
  right: -120px;
  width: 520px;
  height: 520px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(52, 211, 153, 0.18) 0%, transparent 66%);
  pointer-events: none;
}

.footer-inner {
  position: relative;
  width: 100%;
  max-width: var(--content-wide);
  margin: 0 auto;
  padding: clamp(3rem, 6vw, 4.5rem) var(--page-pad-x) clamp(2.5rem, 4vw, 3.5rem);
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1.5fr);
  gap: clamp(2rem, 5vw, 4.5rem);
}

.footer-brand {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.75rem;
}

.footer-kicker {
  margin: 0;
  font-family: var(--font-heading);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #9fe8c4;
}

.footer-wordmark {
  margin: 0;
  font-family: var(--font-heading);
  font-size: clamp(3rem, 8vw, 5.5rem);
  font-weight: 900;
  line-height: 0.85;
  letter-spacing: -0.045em;
  color: #ffffff;
}

.footer-wordmark span {
  color: var(--accent-lime);
}

.footer-mission {
  margin: 0.35rem 0 0;
  max-width: 34ch;
  font-size: 0.95rem;
  line-height: 1.65;
  color: rgba(232, 242, 234, 0.72);
}

.footer-cta {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.75rem;
  min-height: 44px;
  padding: 0.55rem 1.15rem;
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: var(--radius-pill);
  font-family: var(--font-heading);
  font-size: 0.82rem;
  font-weight: 700;
  color: #ffffff;
  text-decoration: none;
  transition: background-color var(--transition-base), border-color var(--transition-base);
}

.footer-cta:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.45);
}

.footer-cta span {
  transition: transform var(--transition-base);
}

.footer-cta:hover span {
  transform: translateX(3px);
}

.footer-cols {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(1.5rem, 3vw, 2.5rem);
}

.footer-col {
  min-width: 0;
}

.footer-heading {
  margin: 0 0 1rem;
  padding-bottom: 0.6rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
  font-family: var(--font-heading);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.55);
}

.footer-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}

.footer-link {
  display: inline-block;
  font-size: 0.9rem;
  font-weight: 500;
  line-height: 1.45;
  color: rgba(232, 242, 234, 0.78);
  text-decoration: none;
  transition: color var(--transition-fast), transform var(--transition-fast);
}

.footer-link:hover {
  color: var(--accent-lime);
}

.footer-link--contact {
  display: inline-flex;
  align-items: flex-start;
  gap: 0.55rem;
  word-break: break-word;
}

.footer-link--static {
  cursor: default;
}

.footer-icon {
  flex: none;
  margin-top: 0.15rem;
  color: #9fe8c4;
}

.footer-admin {
  display: inline-block;
  margin-top: 1.25rem;
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.03em;
  color: rgba(255, 255, 255, 0.5);
  text-decoration: none;
  border-bottom: 1px solid transparent;
  transition: color var(--transition-fast), border-color var(--transition-fast);
}

.footer-admin:hover {
  color: #ffffff;
  border-bottom-color: rgba(255, 255, 255, 0.4);
}

.footer-bottom {
  position: relative;
  width: 100%;
  max-width: var(--content-wide);
  margin: 0 auto;
  padding: 1.4rem var(--page-pad-x) 1.6rem;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.85rem 1.5rem;
}

.footer-legal,
.footer-signature {
  margin: 0;
  font-size: 0.78rem;
  color: rgba(232, 242, 234, 0.55);
}

.footer-signature {
  letter-spacing: 0.1em;
  text-transform: uppercase;
  font-size: 0.66rem;
  font-weight: 600;
}

.footer-top-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 40px;
  padding: 0.4rem 0.9rem;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: var(--radius-pill);
  color: rgba(255, 255, 255, 0.8);
  font-family: var(--font-heading);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background-color var(--transition-fast), color var(--transition-fast);
}

.footer-top-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

@media (max-width: 1023px) {
  .footer-inner {
    grid-template-columns: minmax(0, 1fr);
    gap: 2.5rem;
  }
}

@media (max-width: 640px) {
  .footer-cols {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2rem 1.5rem;
  }

  .footer-bottom {
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
  }

  .footer-signature {
    display: none;
  }
}

@media (max-width: 380px) {
  .footer-cols {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
