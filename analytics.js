/* ===== GA4 event tracking (shared by / and /archive) =====
 * One helper for every custom event. The GA tag itself is configured in each
 * page's <head>; this file only sends events.
 *
 *   Clicks:   add data-track="event_name" to a link or button, plus one
 *             data-t-<param>="value" per parameter, e.g.
 *             <a data-track="social_click" data-t-platform="github" ...>
 *             (data-t-link-location becomes the parameter link_location).
 *   Code:     window.pfTrack("event_name", { param: "value" })
 *   Sections: add data-section="name" to an element; a section_view event is
 *             sent once per page view when it is substantially on screen.
 *   Debug:    open any page with ?debug_mode=1 to see its events in DebugView.
 *
 * Privacy: only send fixed labels and project/section names. Never send
 * names, email addresses, mailto URLs or free text typed by a visitor.
 */
(function () {
  var DEBUG = /[?&]debug_mode=1(&|$)/.test(location.search);
  var PAGE_TYPE = /\/archive(\/|$)/.test(location.pathname) ? "archive" : "home";

  function track(name, params) {
    if (typeof window.gtag !== "function" || !name) return;
    var p = {};
    for (var k in params || {}) {
      if (params[k] !== undefined && params[k] !== null && params[k] !== "") p[k] = params[k];
    }
    p.page_type = PAGE_TYPE;
    if (DEBUG) p.debug_mode = true;
    window.gtag("event", name, p);
  }

  // "source_code" | "video" | "post" | "live_demo", from a project URL
  track.linkType = function (url) {
    var u = String(url || "");
    if (/github\.com/i.test(u)) return "source_code";
    if (/loom\.com|youtube\.com|youtu\.be/i.test(u)) return "video";
    if (/linkedin\.com/i.test(u)) return "post";
    return "live_demo";
  };

  track.slug = function (s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  };

  window.pfTrack = track;

  // ---- clicks: one delegated listener (capture phase, so it still runs when
  // a component stops propagation, e.g. the View button inside a card) ----
  function toSnake(s) {
    return s.replace(/[A-Z]/g, function (c) { return "_" + c.toLowerCase(); }).replace(/^_/, "");
  }

  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest ? e.target.closest("[data-track]") : null;
    if (!el) return;
    var params = {};
    var ds = el.dataset;
    for (var key in ds) {
      // data-t-link-location -> dataset.tLinkLocation -> link_location
      if (key.length > 1 && key.charAt(0) === "t" && /[A-Z]/.test(key.charAt(1))) {
        params[toSnake(key.slice(1))] = ds[key];
      }
    }
    track(ds.track, params);
  }, true);

  // ---- section views: once per section per page view ----
  var seen = {};
  var watched = typeof WeakSet === "function" ? new WeakSet() : null;
  var io = null;

  function onIntersect(entries) {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    entries.forEach(function (en) {
      var name = en.target.getAttribute("data-section");
      if (!name || seen[name] || !en.isIntersecting) return;
      // "seen" = 40% of the section is visible, or it fills 40% of the
      // screen (tall sections can never be 40% visible on a phone)
      var visible = en.intersectionRect.height;
      var need = Math.min(en.boundingClientRect.height * 0.4, vh * 0.4);
      if (visible >= need && need > 0) {
        seen[name] = true;
        io.unobserve(en.target);
        track("section_view", { section_name: name });
      }
    });
  }

  function scan() {
    if (!io) return;
    var els = document.querySelectorAll("[data-section]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (watched && watched.has(el)) continue;
      if (seen[el.getAttribute("data-section")]) continue;
      if (watched) watched.add(el);
      io.observe(el);
    }
  }

  function start() {
    if (!("IntersectionObserver" in window)) return;
    var steps = [];
    for (var t = 0; t <= 20; t++) steps.push(t / 20);
    io = new IntersectionObserver(onIntersect, { threshold: steps });
    scan();
    // the home page is rendered by React after load: pick up sections as they appear
    var pending = false;
    new MutationObserver(function () {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () { pending = false; scan(); });
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
