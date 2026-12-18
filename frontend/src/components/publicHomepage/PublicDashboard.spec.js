import { mount } from "@vue/test-utils";
import { describe, it, expect } from "vitest";
import PublicDashboard from "./PublicDashboard.vue";
import { defaultLayout } from "@/publicHomepage/widgetRegistry";

const metrics = {
  counters: {
    research_unit: 12,
    publication_printing: 5,
    tech_transfer: 3,
    research_centers: 9,
    extension_projects: 7,
    commercialization: 4,
    partnerships: 42,
    total_inquiries: 31,
  },
  breakdowns: {
    inquiry_status: [{ label: "Pending", count: 10 }],
    centers_inquiry: [],
  },
  series: {
    activity_trend_quarters: [
      { label: "Q1", count: 4 },
      { label: "Q2", count: 9 },
    ],
  },
};

const baseProps = { layout: defaultLayout(), metrics, showCentersPanel: false };

describe("PublicDashboard variants", () => {
  it("kpis variant renders only the KPI ledger for the hero bottom-left", () => {
    const wrapper = mount(PublicDashboard, {
      props: { ...baseProps, variant: "kpis" },
    });

    expect(wrapper.classes()).toContain("public-dashboard--kpis");
    expect(wrapper.find(".pd-metric-grid").exists()).toBe(true);
    expect(wrapper.findAll(".pd-metric-card").length).toBeGreaterThan(0);
    expect(wrapper.find(".pd-topbar").exists()).toBe(false);
    expect(wrapper.find(".pd-charts-row").exists()).toBe(false);
    // Exactly one live region across the split dashboard (the KPI values).
    expect(wrapper.attributes("aria-live")).toBe("polite");
  });

  it("charts variant renders the topbar and charts without KPI cards", () => {
    const wrapper = mount(PublicDashboard, {
      props: { ...baseProps, variant: "charts" },
    });

    expect(wrapper.classes()).toContain("public-dashboard--charts");
    expect(wrapper.find(".pd-topbar").exists()).toBe(true);
    expect(wrapper.find(".pd-charts-row").exists()).toBe(true);
    expect(wrapper.find(".pd-metric-grid").exists()).toBe(false);
    // The split keeps exactly one polite live region — on the KPI ledger.
    expect(wrapper.attributes("aria-live")).toBeUndefined();
  });

  it("full variant keeps every section (standalone use)", () => {
    const wrapper = mount(PublicDashboard, {
      props: { ...baseProps, variant: "full" },
    });

    expect(wrapper.find(".pd-topbar").exists()).toBe(true);
    expect(wrapper.find(".pd-metric-grid").exists()).toBe(true);
    expect(wrapper.find(".pd-charts-row").exists()).toBe(true);
  });
});
