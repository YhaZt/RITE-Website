<template>
  <header class="site-header">
    <!-- Utility strip: institutional context + direct contact routes -->
    <div class="utility-bar">
      <div class="utility-inner">
        <p class="utility-institution">
          Mindoro State University
          <span class="utility-sep" aria-hidden="true">/</span>
          <span class="utility-muted">Research · Innovation · Technology · Extension</span>
        </p>
        <div class="utility-links">
          <a :href="`mailto:${contactInfo.email}`" class="utility-link">{{ contactInfo.email }}</a>
          <router-link to="/news" class="utility-link">News</router-link>
          <router-link to="/contact" class="utility-link">Contact</router-link>
        </div>
      </div>
    </div>

    <!-- Masthead -->
    <div class="masthead" :class="{ 'is-scrolled': scrolled }">
      <div class="masthead-inner">
        <router-link to="/" class="brand" aria-label="RITE — return to homepage" @click="closeAll">
          <img :src="riteLogo" alt="" class="brand-logo" width="168" height="48" />
          <span class="brand-copy">
            <strong class="brand-mark">RITE</strong>
            <span class="brand-sub">Mindoro State University</span>
          </span>
        </router-link>

        <nav class="primary-nav" aria-label="Primary">
          <ul class="nav-list">
            <li>
              <router-link to="/" class="nav-link" active-class="is-active" @click="closeAll">Home</router-link>
            </li>
            <li>
              <router-link to="/about" class="nav-link" active-class="is-active" @click="closeAll">About</router-link>
            </li>

            <li
              class="nav-group"
              :class="{ 'is-open': activeDropdown === 'research' }"
              @mouseenter="openDropdown('research')"
              @mouseleave="closeDropdown('research')"
              @focusin="openDropdown('research')"
            >
              <router-link
                to="/research"
                class="nav-link nav-link--parent"
                :class="{ 'is-active': isDropdownActive(['/research', '/publication-and-printing', '/research-unit']) }"
                @click="closeAll"
              >
                Research
                <span class="caret" aria-hidden="true"></span>
              </router-link>
              <div class="nav-panel">
                <p class="panel-label">Research &amp; Publication</p>
                <ul class="panel-list">
                  <li><router-link to="/research" class="panel-link" @click="closeAll">Overview &amp; services</router-link></li>
                  <li><router-link to="/publication-and-printing" class="panel-link" @click="closeAll">Publication &amp; Printing Unit</router-link></li>
                  <li><router-link to="/research-unit" class="panel-link" @click="closeAll">Research Unit</router-link></li>
                </ul>
              </div>
            </li>

            <li
              class="nav-group"
              :class="{ 'is-open': activeDropdown === 'innovation' }"
              @mouseenter="openDropdown('innovation')"
              @mouseleave="closeDropdown('innovation')"
              @focusin="openDropdown('innovation')"
            >
              <router-link
                to="/innovation"
                class="nav-link nav-link--parent"
                :class="{ 'is-active': isDropdownActive(['/innovation', '/technology-transfer', '/innovation-hub', '/bukid-hub', '/project-mauya']) }"
                @click="closeAll"
              >
                Innovation
                <span class="caret" aria-hidden="true"></span>
              </router-link>
              <div class="nav-panel">
                <p class="panel-label">Innovation ecosystem</p>
                <ul class="panel-list">
                  <li><router-link to="/innovation" class="panel-link" @click="closeAll">Overview &amp; pillars</router-link></li>
                  <li><router-link to="/technology-transfer" class="panel-link" @click="closeAll">Tech Transfer &amp; Patents</router-link></li>
                  <li>
                    <a href="https://www.minsuibibes.com" target="_blank" rel="noopener noreferrer" class="panel-link" @click="closeAll">
                      Minsu I-BIBES
                      <span class="panel-external" aria-hidden="true">↗</span>
                    </a>
                  </li>
                  <li><router-link to="/innovation-hub" class="panel-link" @click="closeAll">Innovation Hub</router-link></li>
                  <li><router-link to="/bukid-hub" class="panel-link panel-link--sub" @click="closeAll">BUKID Hub</router-link></li>
                  <li><router-link to="/project-mauya" class="panel-link panel-link--sub" @click="closeAll">Project MAUYA</router-link></li>
                </ul>
              </div>
            </li>

            <li>
              <router-link to="/ethics" class="nav-link" active-class="is-active" @click="closeAll">Ethics</router-link>
            </li>
            <li>
              <router-link to="/extension" class="nav-link" active-class="is-active" @click="closeAll">Extension</router-link>
            </li>

            <li
              class="nav-group"
              :class="{ 'is-open': activeDropdown === 'centers' }"
              @mouseenter="openDropdown('centers')"
              @mouseleave="closeDropdown('centers')"
              @focusin="openDropdown('centers')"
            >
              <router-link
                to="/centers"
                class="nav-link nav-link--parent"
                :class="{ 'is-active': isRouteActive('/centers') }"
                @click="closeAll"
              >
                Centers
                <span class="caret" aria-hidden="true"></span>
              </router-link>
              <div class="nav-panel nav-panel--wide">
                <p class="panel-label">Research centers — 9 specializations</p>
                <ul class="panel-list panel-list--grid">
                  <li><router-link to="/centers/mindoro-development" class="panel-link" @click="closeAll">Mindoro Development &amp; Studies</router-link></li>
                  <li><router-link to="/centers/digital-innovation" class="panel-link" @click="closeAll">Digital Innovation &amp; Emerging Tech</router-link></li>
                  <li><router-link to="/centers/environmental-studies" class="panel-link" @click="closeAll">Environmental Studies</router-link></li>
                  <li><router-link to="/centers/fisheries-research" class="panel-link" @click="closeAll">Fisheries Research</router-link></li>
                  <li><router-link to="/centers/mimaropa-food" class="panel-link" @click="closeAll">MIMAROPA Food Innovation</router-link></li>
                  <li><router-link to="/centers/island-education" class="panel-link" @click="closeAll">Island Education &amp; Sustainability</router-link></li>
                  <li><router-link to="/centers/peace-criminology" class="panel-link" @click="closeAll">Peace, Criminology &amp; Law</router-link></li>
                  <li><router-link to="/centers/smart-agriculture" class="panel-link" @click="closeAll">Smart Agriculture &amp; Biosystems</router-link></li>
                  <li><router-link to="/centers/textile-fiber" class="panel-link" @click="closeAll">Natural Textile Fiber</router-link></li>
                </ul>
              </div>
            </li>
          </ul>
        </nav>

        <div class="header-actions">
          <div
            v-if="user"
            class="nav-group user-group"
            :class="{ 'is-open': activeDropdown === 'user' }"
            @mouseenter="openDropdown('user')"
            @mouseleave="closeDropdown('user')"
            @focusin="openDropdown('user')"
          >
            <button
              type="button"
              class="header-login user-trigger"
              :aria-expanded="activeDropdown === 'user'"
            >
              <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" stroke-width="1.8" fill="none" aria-hidden="true">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              Admin
              <span class="caret" aria-hidden="true"></span>
            </button>
            <div class="nav-panel nav-panel--right">
              <ul class="panel-list">
                <li><router-link to="/admin" class="panel-link" @click="closeAll">Dashboard</router-link></li>
                <li><router-link to="/change-password" class="panel-link" @click="closeAll">Change password</router-link></li>
                <li><button type="button" class="panel-link panel-link--danger" @click="handleLogout">Log out</button></li>
              </ul>
            </div>
          </div>
          <router-link v-else to="/login" class="header-login" @click="closeAll">Log in</router-link>

          <router-link to="/contact" class="header-cta" @click="closeAll">
            Get in touch
            <span class="header-cta-arrow" aria-hidden="true">→</span>
          </router-link>

          <button
            type="button"
            class="menu-toggle"
            :class="{ 'is-open': mobileMenuOpen }"
            :aria-expanded="mobileMenuOpen ? 'true' : 'false'"
            aria-controls="mobile-menu"
            @click="toggleMobileMenu"
          >
            <span class="menu-bars" aria-hidden="true"><span></span><span></span></span>
            <span class="sr-only">{{ mobileMenuOpen ? 'Close menu' : 'Open menu' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile / tablet sheet -->
    <Teleport to="body">
      <transition name="sheet-fade">
        <div v-if="mobileMenuOpen" class="sheet-overlay" @click="closeAll"></div>
      </transition>

      <transition name="sheet-slide">
        <aside
          v-if="mobileMenuOpen"
          id="mobile-menu"
          class="mobile-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
        >
          <div class="sheet-head">
            <router-link to="/" class="sheet-brand" @click="closeAll">
              <img :src="riteLogo" alt="" class="sheet-logo" />
              <span class="sheet-brand-mark">RITE</span>
            </router-link>
            <button type="button" class="sheet-close" aria-label="Close menu" @click="closeAll">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="1.8" fill="none" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <nav class="sheet-nav" aria-label="Mobile primary">
            <ul class="sheet-list">
              <li><router-link to="/" class="sheet-link" active-class="is-active" @click="closeAll">Home</router-link></li>
              <li><router-link to="/about" class="sheet-link" active-class="is-active" @click="closeAll">About</router-link></li>

              <li class="sheet-group">
                <button
                  type="button"
                  class="sheet-link sheet-trigger"
                  :aria-expanded="mobileAccordions.research ? 'true' : 'false'"
                  @click="toggleAccordion('research')"
                >
                  Research &amp; Publication
                  <span class="sheet-caret" :class="{ rotated: mobileAccordions.research }" aria-hidden="true"></span>
                </button>
                <ul v-show="mobileAccordions.research" class="sheet-sub">
                  <li><router-link to="/research" class="sheet-sub-link" @click="closeAll">Overview &amp; services</router-link></li>
                  <li><router-link to="/publication-and-printing" class="sheet-sub-link" @click="closeAll">Publication &amp; Printing Unit</router-link></li>
                  <li><router-link to="/research-unit" class="sheet-sub-link" @click="closeAll">Research Unit</router-link></li>
                </ul>
              </li>

              <li class="sheet-group">
                <button
                  type="button"
                  class="sheet-link sheet-trigger"
                  :aria-expanded="mobileAccordions.innovation ? 'true' : 'false'"
                  @click="toggleAccordion('innovation')"
                >
                  Innovation
                  <span class="sheet-caret" :class="{ rotated: mobileAccordions.innovation }" aria-hidden="true"></span>
                </button>
                <ul v-show="mobileAccordions.innovation" class="sheet-sub">
                  <li><router-link to="/innovation" class="sheet-sub-link" @click="closeAll">Overview &amp; pillars</router-link></li>
                  <li><router-link to="/technology-transfer" class="sheet-sub-link" @click="closeAll">Tech Transfer &amp; Patents</router-link></li>
                  <li><a href="https://www.minsuibibes.com" target="_blank" rel="noopener noreferrer" class="sheet-sub-link" @click="closeAll">Minsu I-BIBES ↗</a></li>
                  <li><router-link to="/innovation-hub" class="sheet-sub-link" @click="closeAll">Innovation Hub</router-link></li>
                  <li><router-link to="/bukid-hub" class="sheet-sub-link" @click="closeAll">BUKID Hub</router-link></li>
                  <li><router-link to="/project-mauya" class="sheet-sub-link" @click="closeAll">Project MAUYA</router-link></li>
                </ul>
              </li>

              <li><router-link to="/ethics" class="sheet-link" active-class="is-active" @click="closeAll">Research Ethics</router-link></li>
              <li><router-link to="/extension" class="sheet-link" active-class="is-active" @click="closeAll">Extension</router-link></li>

              <li class="sheet-group">
                <button
                  type="button"
                  class="sheet-link sheet-trigger"
                  :aria-expanded="mobileAccordions.centers ? 'true' : 'false'"
                  @click="toggleAccordion('centers')"
                >
                  Research Centers
                  <span class="sheet-caret" :class="{ rotated: mobileAccordions.centers }" aria-hidden="true"></span>
                </button>
                <ul v-show="mobileAccordions.centers" class="sheet-sub">
                  <li><router-link to="/centers" class="sheet-sub-link" @click="closeAll">All research centers</router-link></li>
                  <li><router-link to="/centers/mindoro-development" class="sheet-sub-link" @click="closeAll">Mindoro Development &amp; Studies</router-link></li>
                  <li><router-link to="/centers/digital-innovation" class="sheet-sub-link" @click="closeAll">Digital Innovation &amp; Emerging Tech</router-link></li>
                  <li><router-link to="/centers/environmental-studies" class="sheet-sub-link" @click="closeAll">Environmental Studies</router-link></li>
                  <li><router-link to="/centers/fisheries-research" class="sheet-sub-link" @click="closeAll">Fisheries Research</router-link></li>
                  <li><router-link to="/centers/mimaropa-food" class="sheet-sub-link" @click="closeAll">MIMAROPA Food Innovation</router-link></li>
                  <li><router-link to="/centers/island-education" class="sheet-sub-link" @click="closeAll">Island Education &amp; Sustainability</router-link></li>
                  <li><router-link to="/centers/peace-criminology" class="sheet-sub-link" @click="closeAll">Peace, Criminology &amp; Law</router-link></li>
                  <li><router-link to="/centers/smart-agriculture" class="sheet-sub-link" @click="closeAll">Smart Agriculture &amp; Biosystems</router-link></li>
                  <li><router-link to="/centers/textile-fiber" class="sheet-sub-link" @click="closeAll">Natural Textile Fiber</router-link></li>
                </ul>
              </li>

              <li><router-link to="/news" class="sheet-link" active-class="is-active" @click="closeAll">News</router-link></li>
            </ul>
          </nav>

          <div class="sheet-footer">
            <template v-if="user">
              <router-link to="/admin" class="sheet-action sheet-action--primary" @click="closeAll">Admin dashboard</router-link>
              <button type="button" class="sheet-action sheet-action--ghost" @click="handleLogout">Log out</button>
            </template>
            <router-link v-else to="/login" class="sheet-action sheet-action--primary" @click="closeAll">Log in</router-link>

            <a :href="`mailto:${contactInfo.email}`" class="sheet-contact">{{ contactInfo.email }}</a>
            <a :href="`tel:${contactInfo.phone}`" class="sheet-contact">{{ contactInfo.phone }}</a>
          </div>
        </aside>
      </transition>
    </Teleport>
  </header>
</template>

<script setup>
import { ref, reactive, watch, onMounted, onUnmounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { riteLogo, contactInfo } from "@/data/siteData";
import { useAuth } from "@/composables/useAuth";

const router = useRouter();
const route = useRoute();
const { user, logout } = useAuth();

const mobileMenuOpen = ref(false);
const activeDropdown = ref("");
const scrolled = ref(false);

const mobileAccordions = reactive({
  research: false,
  innovation: false,
  centers: false,
});

const openDropdown = (type) => {
  activeDropdown.value = type;
};

const closeDropdown = (type) => {
  if (activeDropdown.value === type) {
    activeDropdown.value = "";
  }
};

const toggleMobileMenu = () => {
  mobileMenuOpen.value = !mobileMenuOpen.value;
};

const toggleAccordion = (key) => {
  mobileAccordions[key] = !mobileAccordions[key];
};

const closeAll = () => {
  mobileMenuOpen.value = false;
  activeDropdown.value = "";
  mobileAccordions.research = false;
  mobileAccordions.innovation = false;
  mobileAccordions.centers = false;
};

const handleLogout = async () => {
  closeAll();
  await logout();
  router.push("/");
};

const isRouteActive = (path) => route.path.startsWith(path);

const isDropdownActive = (paths) => paths.some((p) => route.path === p);

const handleClickOutside = (e) => {
  if (!e.target.closest(".site-header") && !e.target.closest(".mobile-sheet")) {
    closeAll();
  }
};

const handleKeydown = (e) => {
  if (e.key === "Escape" && (mobileMenuOpen.value || activeDropdown.value)) {
    closeAll();
  }
};

const handleScroll = () => {
  scrolled.value = window.scrollY > 8;
};

// Lock background scrolling while the sheet is open.
watch(mobileMenuOpen, (open) => {
  document.body.style.overflow = open ? "hidden" : "";
});

// Close the sheet whenever navigation completes.
watch(
  () => route.fullPath,
  () => {
    if (mobileMenuOpen.value) closeAll();
  }
);

onMounted(() => {
  document.addEventListener("click", handleClickOutside);
  document.addEventListener("keydown", handleKeydown);
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
  document.removeEventListener("keydown", handleKeydown);
  window.removeEventListener("scroll", handleScroll);
  document.body.style.overflow = "";
});
</script>

<style scoped>
/* --------------------------------------------------------------------------
   Header shell
   -------------------------------------------------------------------------- */
.site-header {
  position: relative;
  width: 100%;
  z-index: 100;
  font-family: var(--font-body);
}

/* Utility strip */
.utility-bar {
  background: var(--rite-green-900);
  color: rgba(255, 255, 255, 0.72);
}

.utility-inner {
  width: 100%;
  max-width: var(--content-wide);
  margin: 0 auto;
  padding: 0 var(--page-pad-x);
  min-height: 34px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.68rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-weight: 600;
}

.utility-institution {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.utility-sep {
  color: rgba(255, 255, 255, 0.32);
}

.utility-muted {
  color: rgba(255, 255, 255, 0.55);
  font-weight: 500;
}

.utility-links {
  display: flex;
  align-items: center;
  gap: 1.35rem;
  flex-shrink: 0;
}

.utility-link {
  color: rgba(255, 255, 255, 0.68);
  text-decoration: none;
  transition: color var(--transition-fast);
}

.utility-link:hover {
  color: var(--accent-lime);
}

/* Masthead */
.masthead {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(14px) saturate(160%);
  border-bottom: 1px solid var(--rule);
  transition: box-shadow var(--transition-base), background-color var(--transition-base);
}

.masthead.is-scrolled {
  box-shadow: 0 12px 30px -24px rgba(5, 40, 24, 0.55);
  background: rgba(255, 255, 255, 0.98);
}

.masthead-inner {
  width: 100%;
  max-width: var(--content-wide);
  margin: 0 auto;
  padding: 0 var(--page-pad-x);
  height: 74px;
  display: flex;
  align-items: center;
  gap: clamp(1rem, 2.2vw, 2.25rem);
}

/* Brand */
.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  text-decoration: none;
  flex: none;
  min-width: 0;
}

.brand-logo {
  height: 44px;
  width: auto;
  object-fit: contain;
  display: block;
}

.brand-copy {
  display: none;
  flex-direction: column;
  line-height: 1;
  border-left: 1px solid var(--rule);
  padding-left: 0.75rem;
}

.brand-mark {
  font-family: var(--font-heading);
  font-size: 1.15rem;
  font-weight: 900;
  letter-spacing: 0.04em;
  color: var(--rite-green-900);
}

.brand-sub {
  font-size: 0.6rem;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--color-text-subtle);
  margin-top: 0.2rem;
  font-weight: 600;
}

/* Primary nav */
.primary-nav {
  display: none;
  flex: 1;
  justify-content: center;
  min-width: 0;
}

.nav-list {
  display: flex;
  align-items: center;
  gap: 0.1rem;
  list-style: none;
  margin: 0;
  padding: 0;
}

.nav-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.6rem 0.6rem;
  min-height: 44px;
  font-family: var(--font-heading);
  font-size: 0.85rem;
  font-weight: 600;
  color: #3a4a40;
  text-decoration: none;
  border-radius: var(--radius-xs);
  white-space: nowrap;
  transition: color var(--transition-fast);
}

.nav-link::after {
  content: "";
  position: absolute;
  left: 0.6rem;
  right: 0.6rem;
  bottom: 0.35rem;
  height: 1.5px;
  background: var(--rite-green-700);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform var(--transition-base);
}

.nav-link:hover {
  color: var(--rite-green-700);
}

.nav-link:hover::after,
.nav-link.is-active::after {
  transform: scaleX(1);
}

.nav-link.is-active {
  color: var(--rite-green-900);
}

.caret {
  width: 0;
  height: 0;
  border-left: 3.5px solid transparent;
  border-right: 3.5px solid transparent;
  border-top: 4px solid currentColor;
  opacity: 0.55;
  transition: transform var(--transition-fast), opacity var(--transition-fast);
}

.nav-group:hover .caret,
.nav-group.is-open .caret {
  transform: rotate(180deg);
  opacity: 1;
}

/* Dropdown panels (hover + keyboard via focus-within) */
.nav-group {
  position: relative;
}

.nav-panel {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  min-width: 248px;
  padding: 0.55rem;
  background: #ffffff;
  border: 1px solid var(--rule);
  border-radius: var(--radius-sm);
  box-shadow: 0 26px 50px -30px rgba(5, 40, 24, 0.45), 0 2px 6px rgba(5, 40, 24, 0.04);
  opacity: 0;
  visibility: hidden;
  transform: translateY(6px);
  pointer-events: none;
  transition: opacity var(--transition-base), transform var(--transition-base), visibility var(--transition-base);
  z-index: 110;
}

.nav-group.is-open .nav-panel,
.nav-group:focus-within .nav-panel {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
  pointer-events: auto;
}

.nav-panel--wide {
  min-width: 540px;
  left: auto;
  right: 0;
}

.nav-panel--right {
  left: auto;
  right: 0;
  min-width: 210px;
}

.panel-label {
  margin: 0 0 0.4rem;
  padding: 0.35rem 0.65rem 0.55rem;
  border-bottom: 1px solid var(--rule);
  font-family: var(--font-heading);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--color-text-subtle);
}

.panel-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.panel-list--grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 0.35rem;
}

.panel-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.55rem 0.65rem;
  border-radius: var(--radius-xs);
  font-size: 0.84rem;
  font-weight: 500;
  line-height: 1.35;
  color: #33443a;
  text-decoration: none;
  background: transparent;
  border: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
  transition: background-color var(--transition-fast), color var(--transition-fast);
}

.panel-link:hover {
  background: var(--color-surface-muted);
  color: var(--rite-green-800);
}

.panel-link--sub {
  padding-left: 1.15rem;
  color: var(--color-text-muted);
}

.panel-link--danger {
  color: #b91c1c;
}

.panel-link--danger:hover {
  background: rgba(220, 38, 38, 0.08);
  color: #991b1b;
}

.panel-external {
  font-size: 0.7rem;
  opacity: 0.6;
}

/* Header actions */
.header-actions {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  margin-left: auto;
  flex: none;
}

.header-login {
  display: none;
  align-items: center;
  gap: 0.35rem;
  min-height: 42px;
  padding: 0.4rem 0.5rem;
  border: none;
  background: transparent;
  font-family: var(--font-heading);
  font-size: 0.84rem;
  font-weight: 600;
  color: #3a4a40;
  text-decoration: none;
  cursor: pointer;
  transition: color var(--transition-fast);
}

.header-login:hover {
  color: var(--rite-green-700);
}

.header-cta {
  display: none;
  align-items: center;
  gap: 0.5rem;
  min-height: 42px;
  padding: 0.55rem 1.15rem;
  border-radius: var(--radius-pill);
  background: var(--rite-green-900);
  color: #ffffff;
  font-family: var(--font-heading);
  font-size: 0.82rem;
  font-weight: 700;
  text-decoration: none;
  transition: background-color var(--transition-base), transform var(--transition-base);
}

.header-cta:hover {
  background: var(--rite-green-700);
  transform: translateY(-1px);
}

.header-cta-arrow {
  transition: transform var(--transition-base);
}

.header-cta:hover .header-cta-arrow {
  transform: translateX(3px);
}

/* Menu toggle */
.menu-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  background: transparent;
  border: 1px solid var(--rule);
  border-radius: var(--radius-xs);
  cursor: pointer;
  transition: border-color var(--transition-fast), background-color var(--transition-fast);
}

.menu-toggle:hover {
  background: var(--color-surface-muted);
  border-color: var(--color-border-strong);
}

.menu-bars {
  display: flex;
  flex-direction: column;
  gap: 5px;
  width: 18px;
}

.menu-bars span {
  display: block;
  height: 1.5px;
  width: 100%;
  background: var(--rite-green-900);
  transition: transform var(--transition-base), opacity var(--transition-base);
}

.menu-toggle.is-open .menu-bars span:first-child {
  transform: translateY(3.25px) rotate(45deg);
}

.menu-toggle.is-open .menu-bars span:last-child {
  transform: translateY(-3.25px) rotate(-45deg);
}

/* --------------------------------------------------------------------------
   Mobile sheet
   -------------------------------------------------------------------------- */
.sheet-overlay {
  position: fixed;
  inset: 0;
  background: rgba(4, 20, 12, 0.45);
  backdrop-filter: blur(2px);
  z-index: 9998;
}

.mobile-sheet {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: var(--color-bg);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.sheet-head {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.85rem var(--page-pad-x);
  background: rgba(255, 255, 255, 0.97);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--rule);
}

.sheet-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  text-decoration: none;
}

.sheet-logo {
  height: 38px;
  width: auto;
}

.sheet-brand-mark {
  font-family: var(--font-heading);
  font-size: 1rem;
  font-weight: 900;
  letter-spacing: 0.06em;
  color: var(--rite-green-900);
  border-left: 1px solid var(--rule);
  padding-left: 0.6rem;
}

.sheet-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--rule);
  border-radius: var(--radius-xs);
  background: transparent;
  color: var(--rite-green-900);
  cursor: pointer;
}

.sheet-nav {
  flex: 1;
  padding: 0.5rem var(--page-pad-x) 2rem;
}

.sheet-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.sheet-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  min-height: 56px;
  padding: 0.85rem 0.15rem;
  border: none;
  border-bottom: 1px solid var(--rule);
  background: transparent;
  font-family: var(--font-heading);
  font-size: 1.1rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--color-text);
  text-decoration: none;
  text-align: left;
  cursor: pointer;
  transition: color var(--transition-fast), padding-left var(--transition-fast);
}

.sheet-link:hover,
.sheet-link.is-active {
  color: var(--rite-green-700);
}

.sheet-trigger {
  font-weight: 700;
}

.sheet-caret {
  width: 0;
  height: 0;
  border-left: 4px solid transparent;
  border-right: 4px solid transparent;
  border-top: 5px solid currentColor;
  opacity: 0.5;
  transition: transform var(--transition-base);
  flex: none;
}

.sheet-caret.rotated {
  transform: rotate(180deg);
}

.sheet-sub {
  list-style: none;
  margin: 0.35rem 0 0.75rem;
  padding: 0 0 0 0.85rem;
  border-left: 1px solid var(--rule);
  display: flex;
  flex-direction: column;
}

.sheet-sub-link {
  display: block;
  padding: 0.6rem 0.35rem;
  font-size: 0.92rem;
  font-weight: 500;
  color: var(--color-text-muted);
  text-decoration: none;
  border-radius: var(--radius-xs);
  transition: color var(--transition-fast), background-color var(--transition-fast);
}

.sheet-sub-link:hover {
  color: var(--rite-green-700);
  background: rgba(9, 74, 37, 0.04);
}

.sheet-footer {
  padding: 1.5rem var(--page-pad-x) 2.5rem;
  border-top: 1px solid var(--rule);
  background: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.sheet-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  border-radius: var(--radius-pill);
  font-family: var(--font-heading);
  font-size: 0.95rem;
  font-weight: 700;
  text-decoration: none;
  border: 1px solid transparent;
  cursor: pointer;
}

.sheet-action--primary {
  background: var(--rite-green-900);
  color: #ffffff;
}

.sheet-action--ghost {
  background: transparent;
  border-color: var(--rule);
  color: var(--color-text-muted);
}

.sheet-contact {
  text-align: center;
  font-size: 0.85rem;
  color: var(--color-text-muted);
  text-decoration: none;
  margin-top: 0.15rem;
}

.sheet-contact:hover {
  color: var(--rite-green-700);
}

/* Transitions */
.sheet-fade-enter-active,
.sheet-fade-leave-active {
  transition: opacity var(--transition-base);
}

.sheet-fade-enter-from,
.sheet-fade-leave-to {
  opacity: 0;
}

.sheet-slide-enter-active,
.sheet-slide-leave-active {
  transition: transform var(--transition-slow), opacity var(--transition-base);
}

.sheet-slide-enter-from,
.sheet-slide-leave-to {
  transform: translateY(-8px);
  opacity: 0;
}

/* --------------------------------------------------------------------------
   Breakpoints
   -------------------------------------------------------------------------- */
@media (min-width: 640px) {
  .brand-copy {
    display: flex;
  }
}

@media (max-width: 1023px) {
  .utility-muted {
    display: none;
  }

  .utility-links .utility-link:first-child {
    display: none;
  }

  .masthead-inner {
    height: 68px;
  }

  .brand-logo {
    height: 40px;
  }
}

@media (min-width: 900px) {
  .header-login {
    display: inline-flex;
  }

  .header-cta {
    display: inline-flex;
  }
}

@media (min-width: 1080px) {
  .primary-nav {
    display: flex;
  }

  .menu-toggle {
    display: none;
  }
}

@media (max-width: 420px) {
  .utility-inner {
    font-size: 0.62rem;
    letter-spacing: 0.08em;
  }

  .sheet-link {
    font-size: 1.02rem;
  }
}
</style>
