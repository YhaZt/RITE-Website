import { describe, it, expect } from "vitest";
import router from "./index";

describe("router page meta", () => {
  it("defines a title and description for every named static route", () => {
    const missing = router
      .getRoutes()
      .filter((r) => r.name && !r.redirect)
      .filter((r) => !r.meta?.title || !r.meta?.description)
      .map((r) => r.path);

    expect(missing).toEqual([]);
  });

  it("sets the document title and meta description on navigation", async () => {
    await router.push("/about");
    await router.isReady();

    expect(document.title).toBe("About | RITE — Mindoro State University");

    const tag = document.querySelector('meta[name="description"]');
    expect(tag).not.toBeNull();
    expect(tag.getAttribute("content")).toContain("RITE");
  });

  it("uses the site name for the home route", async () => {
    await router.push("/");
    await router.isReady();

    expect(document.title).toBe("RITE — Mindoro State University");
  });
});
