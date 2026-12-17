/**
 * Dependency-free HTML sanitizer for untrusted markup rendered via v-html.
 *
 * Uses a minimal allowlist/denylist approach (per the announcement-feature
 * design — intentionally in-house, no DOMPurify):
 *   1. Parse the input with DOMParser into a detached document.
 *   2. Remove <script> and <style> elements entirely.
 *   3. Strip any attribute whose name starts with "on" (inline event handlers).
 *   4. Strip href/src attributes whose value starts with "javascript:".
 *   5. Return the sanitized body.innerHTML.
 *
 * This is a browser-targeted utility: DOMParser is a browser API (also
 * available under the jsdom/happy-dom test environment).
 *
 * @param {string} html - Untrusted HTML string.
 * @returns {string} Sanitized HTML, or "" for non-string/empty/null input.
 */
export function sanitizeHtml(html) {
  if (typeof html !== "string" || html.length === 0) {
    return "";
  }

  const doc = new DOMParser().parseFromString(html, "text/html");

  // 2. Remove dangerous elements entirely.
  doc.querySelectorAll("script, style").forEach((el) => el.remove());

  // 3 & 4. Strip dangerous attributes from every element.
  doc.body.querySelectorAll("*").forEach((el) => {
    // Snapshot attribute names first; removing during iteration mutates the list.
    const attrNames = Array.from(el.attributes, (attr) => attr.name);

    attrNames.forEach((name) => {
      const lowerName = name.toLowerCase();

      // 3. Inline event handlers (onclick, onload, ...).
      if (lowerName.startsWith("on")) {
        el.removeAttribute(name);
        return;
      }

      // 4. javascript: URLs on href/src.
      if (lowerName === "href" || lowerName === "src") {
        const value = (el.getAttribute(name) || "").trim().toLowerCase();
        if (value.startsWith("javascript:")) {
          el.removeAttribute(name);
        }
      }
    });
  });

  // 5. Return sanitized markup.
  return doc.body.innerHTML;
}

export default sanitizeHtml;
