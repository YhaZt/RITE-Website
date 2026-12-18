import { createRouter, createWebHistory } from "vue-router";
import { useAuth } from "@/composables/useAuth";

const SITE_NAME = "RITE — Mindoro State University";

const routes = [
  {
    path: "/",
    name: "Home",
    component: () => import("../views/Home.vue"),
    meta: {
      title: "RITE — Mindoro State University",
      description:
        "Research, Innovation, Technology & Extension at Mindoro State University — evidence-based research, community extension, and technology transfer across Mindoro and MIMAROPA.",
    },
  },
  {
    path: "/login",
    name: "Login",
    component: () => import("../views/auth/Login.vue"),
    meta: {
      title: "Log in",
      description: "Administrator sign-in for the RITE content management console.",
      requiresGuest: true,
    },
  },
  {
    // Public registration is disabled; admin accounts are seeded / created by operators.
    path: "/register",
    redirect: { name: "Login" },
  },
  {
    path: "/forgot-password",
    name: "ForgotPassword",
    component: () => import("../views/auth/ForgotPassword.vue"),
    meta: {
      title: "Forgot password",
      description: "Request a password reset link for your RITE administrator account.",
      requiresGuest: true,
    },
  },
  {
    path: "/reset-password",
    name: "ResetPassword",
    component: () => import("../views/auth/ResetPassword.vue"),
    meta: {
      title: "Reset password",
      description: "Set a new password for your RITE administrator account.",
      requiresGuest: true,
    },
  },
  {
    path: "/change-password",
    name: "ChangePassword",
    component: () => import("../views/auth/ChangePassword.vue"),
    meta: {
      title: "Change password",
      description: "Update the password for your RITE administrator account.",
      requiresAuth: true,
    },
  },
  {
    path: "/about",
    name: "About",
    component: () => import("../views/About.vue"),
    meta: {
      title: "About",
      description:
        "Learn about RITE — the Research, Innovation, Technology & Extension institute of Mindoro State University, its mandate, partners, and people.",
    },
  },
  {
    path: "/research",
    name: "ResearchHome",
    component: () => import("../views/ResearchHome.vue"),
    meta: {
      title: "Research & Publication",
      description:
        "Research services from proposal development to publication — ethical review, grant support, and journal printing for Mindoro State University.",
    },
  },
  {
    path: "/publication-and-printing",
    name: "PublicationPrinting",
    component: () => import("../views/PublicationPrinting.vue"),
    meta: {
      title: "Publication & Printing Unit",
      description:
        "Editorial, publication, and printing support for journals, proceedings, and research outputs at Mindoro State University.",
    },
  },
  {
    path: "/research-unit",
    name: "ResearchUnit",
    component: () => import("../views/ResearchUnit.vue"),
    meta: {
      title: "Research Unit",
      description:
        "The RITE Research Unit coordinates research programmes, grants, and scholarly activity across Mindoro State University.",
    },
  },
  {
    path: "/innovation",
    name: "InnovationHome",
    component: () => import("../views/InnovationHome.vue"),
    meta: {
      title: "Innovation",
      description:
        "The innovation pillars of RITE — turning research into products, services, and partnerships for the region.",
    },
  },
  {
    path: "/technology-transfer",
    name: "TechnologyTransfer",
    component: () => import("../views/TechnologyTransfer.vue"),
    meta: {
      title: "Technology Transfer & Patents",
      description:
        "Technology transfer, patents, licensing, and commercialisation support for Mindoro State University innovations.",
    },
  },
  {
    path: "/innovation-hub",
    name: "InnovationHub",
    component: () => import("../views/InnovationHub.vue"),
    meta: {
      title: "Innovation Hub",
      description:
        "The RITE Innovation Hub — incubation, product development, and startup support for researchers and students.",
    },
  },
  {
    path: "/bukid-hub",
    name: "BukidHub",
    component: () => import("../views/BukidHub.vue"),
    meta: {
      title: "BUKID Hub",
      description:
        "BUKID Hub — agricultural innovation facility and programmes serving farming communities across Mindoro.",
    },
  },
  {
    path: "/project-mauya",
    name: "ProjectMauya",
    component: () => import("../views/ProjectMauya.vue"),
    meta: {
      title: "Project MAUYA",
      description:
        "Project MAUYA — a RITE flagship project advancing community-based research and technology adoption in Mindoro.",
    },
  },
  {
    path: "/ethics",
    name: "Ethics",
    component: () => import("../views/Ethics.vue"),
    meta: {
      title: "Research Ethics",
      description:
        "Research ethics and integrity — clearance, monitoring, and continuing education for studies conducted at Mindoro State University.",
    },
  },
  {
    path: "/extension",
    name: "Extension",
    component: () => import("../views/Extension.vue"),
    meta: {
      title: "Extension & Community Services",
      description:
        "Extension programmes bringing research-based solutions and capacity building to communities across the region.",
    },
  },
  {
    path: "/centers",
    name: "CentersHome",
    component: () => import("../views/CentersHome.vue"),
    meta: {
      title: "Research Centers",
      description:
        "Explore the nine research centers of RITE — from smart agriculture and fisheries to digital innovation and island education.",
    },
  },
  {
    path: "/centers/:id",
    name: "CenterDetails",
    component: () => import("../views/CenterDetails.vue"),
    meta: {
      title: "Research Center",
      description: "Research center profile — focus areas, programmes, and services at Mindoro State University.",
    },
  },
  {
    path: "/contact",
    name: "Contact",
    component: () => import("../views/Contact.vue"),
    meta: {
      title: "Contact",
      description:
        "Contact RITE at Mindoro State University — enquiries, research partnerships, and office details.",
    },
  },
  {
    path: "/news",
    name: "NewsAll",
    component: () => import("../views/NewsAll.vue"),
    meta: {
      title: "News & Events",
      description: "News, announcements, and events from RITE and Mindoro State University.",
    },
  },
  {
    path: "/news/:id",
    name: "NewsDetail",
    component: () => import("../views/NewsDetail.vue"),
    meta: {
      title: "News Article",
      description: "News article from RITE and Mindoro State University.",
    },
  },
  {
    path: "/admin",
    name: "AdminDashboard",
    component: () => import("../views/AdminDashboard.vue"),
    meta: {
      title: "Admin Dashboard",
      description: "RITE content management console.",
      requiresAuth: true,
    },
  },
  {
    path: "/404",
    name: "NotFound",
    component: () => import("../views/NotFound.vue"),
    meta: {
      title: "Page Not Found",
      description: "The page you are looking for does not exist.",
    },
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/404",
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else {
      return { top: 0 };
    }
  },
});

// Per-route document title + meta description so every page ships its own
// browser tab title and search snippet instead of the static index.html value.
function applyPageMeta(to) {
  const title = to.meta.title;
  document.title = !title || title === SITE_NAME ? SITE_NAME : `${title} | ${SITE_NAME}`;

  const description = to.meta.description;
  let tag = document.querySelector('meta[name="description"]');
  if (description) {
    if (!tag) {
      tag = document.createElement("meta");
      tag.setAttribute("name", "description");
      document.head.appendChild(tag);
    }
    tag.setAttribute("content", description);
  }
}

router.afterEach((to) => {
  applyPageMeta(to);
});

router.beforeEach((to) => {
  const { user } = useAuth();

  if (to.meta.requiresAuth && !user.value) {
    return { name: "Login" };
  }

  if (to.meta.requiresGuest && user.value) {
    return { name: "AdminDashboard" };
  }

  return true;
});

export default router;
