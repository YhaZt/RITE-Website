# RITE Full Website Design Audit — Persistent Checklist

Status legend: [ ] not started · [~] inspected · [x] improved & verified · [=] inspected, left unchanged (justified)

## Shared components (inspect once, fix centrally)
- [ ] Navbar.vue + Navbar.css
- [ ] Footer.vue
- [ ] index.css (global tokens / shared classes)
- [ ] ImageCarousel.vue
- [ ] OrganizationalChart.vue

## Public pages (prior work)
- [x] / (Home.vue) — hero, news fallback, donut empty state (prev session)
- [x] /centers/:id (CenterDetails.vue) — prev session
- [x] /news/:id (NewsDetail.vue) — prev session

## Public pages — REMAINING (this task)
- [x] /publication-and-printing — rebuilt hero (2-col, removed orbs), added process section, tightened cards. Verified 1440 + 390, no overflow/errors.
- [x] /research-unit — same editorial rebuild, content-appropriate panel + process. Verified 1440 + 390.
- [x] /technology-transfer — rebuilt hero (2-col panel), harmonized 4 function cards to green tonal 2x2 (removed clashing yellow #FFC107 + red #EB442C in innovation.js), left-aligned editorial section header. Verified 1440 + 390.
- [ ] /innovation-hub (InnovationHub.vue)
- [ ] /bukid-hub (BukidHub.vue)
- [ ] /project-mauya (ProjectMauya.vue)
- [ ] /ethics (Ethics.vue)
- [ ] /extension (Extension.vue)
- [ ] /centers (CentersHome.vue)
- [ ] /research (ResearchHome.vue)
- [ ] /innovation (InnovationHome.vue)
- [ ] /about (About.vue)
- [ ] /contact (Contact.vue)
- [ ] /news (NewsAll.vue)
- [ ] /404 (NotFound.vue)

## Auth pages
- [ ] /login (auth/Login.vue)
- [ ] /forgot-password (auth/ForgotPassword.vue)
- [ ] /reset-password (auth/ResetPassword.vue)
- [ ] /change-password (auth/ChangePassword.vue)

## Admin (/admin — AdminDashboard.vue tabs)
- [ ] Overview
- [ ] News & Events
- [ ] Announcements
- [ ] Hero Carousel
- [ ] Research Centers
- [ ] Ecosystem Directory
- [ ] Organizational Structure
- [ ] Contact Messages
- [ ] Unit Submissions
- [ ] Public Homepage

## Responsive viewports to verify
375x812 · 390x844 · 768x1024 · 1366x768 · 1440x900 · 1920x1080
