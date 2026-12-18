import { mount } from "@vue/test-utils";
import { describe, it, expect } from "vitest";
import App from "./App.vue";
import router from "./router";

describe("App shell accessibility", () => {
  it("renders a skip link that targets the page content region", async () => {
    // Ethics is a static page — no API calls on mount.
    await router.push("/ethics");
    await router.isReady();

    const wrapper = mount(App, { global: { plugins: [router] } });
    await wrapper.vm.$nextTick();

    const skip = wrapper.find("a.skip-link");
    expect(skip.exists()).toBe(true);
    expect(skip.text()).toBe("Skip to content");
    expect(skip.attributes("href")).toBe("#main-content");

    const main = wrapper.find("#main-content");
    expect(main.exists()).toBe(true);
    expect(main.element.tagName).toBe("MAIN");
    expect(main.attributes("tabindex")).toBe("-1");

    wrapper.unmount();
  });
});
