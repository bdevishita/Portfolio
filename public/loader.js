/* Greetings loader shown when moving from one page to another.
   Static pages load this in <head> with data-enter (it covers the page, then lifts).
   Next.js pages have their own entrance (Preloader.tsx) and only use the leaving part. */
(function () {
  "use strict";
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var enter = document.currentScript && document.currentScript.hasAttribute("data-enter");
  var ALL = ["Hello", "नमस्ते", "Hola", "Bonjour", "Ciao", "こんにちは", "ನಮಸ್ಕಾರ"];

  var css = document.createElement("style");
  css.textContent =
    ".pl{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:#f6f5f1;color:#2d6dc3;" +
    "font:500 clamp(1.5rem,3.5vw,2.75rem)/1.2 'Host Grotesk',system-ui,sans-serif;letter-spacing:-.02em;transition:transform .8s cubic-bezier(.76,0,.24,1)}" +
    ".pl::before,.pl::after{content:'';position:absolute;left:-10%;width:120%;height:16vh;background:inherit}" +
    ".pl::after{top:calc(100% - 1px);border-radius:0 0 50% 50%/0 0 100% 100%}" +
    ".pl::before{bottom:calc(100% - 1px);border-radius:50% 50% 0 0/100% 100% 0 0}" +
    ".pl.below{transform:translateY(120%)}.pl.up{transform:translateY(-120%)}.pl.in{transition-duration:.4s}" +
    ":root[data-theme='dark'] .pl{background:#0f0f0e}" +
    "@media (prefers-color-scheme:dark){:root:not([data-theme='light']) .pl{background:#0f0f0e}}";
  (document.head || document.documentElement).appendChild(css);

  function overlay(cls) {
    var el = document.createElement("div");
    el.className = "pl " + (cls || "");
    el.setAttribute("aria-hidden", "true");
    el.appendChild(document.createElement("span"));
    (document.body || document.documentElement).appendChild(el);
    return el;
  }

  if (enter) {
    // first page of the visit plays every greeting, later pages a shorter run
    var seen = false;
    try { seen = sessionStorage.getItem("pl-seen") === "1"; sessionStorage.setItem("pl-seen", "1"); } catch (e) {}
    var words = seen ? ALL.slice(0, 5) : ALL, ms = seen ? 150 : 300, i = 0;
    var el = overlay(), text = el.firstChild;
    text.textContent = words[0];
    var timer = setInterval(function () {
      i += 1;
      if (i < words.length) { text.textContent = words[i]; return; }
      clearInterval(timer);
      el.classList.add("up");
      setTimeout(function () { el.remove(); }, 900);
    }, ms);
  }

  // leaving: cover the screen, then go
  window.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.hasAttribute("download") || (a.target && a.target !== "_self")) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    // the tools and the book reader have their own opening screens
    if (/\/(live|read)\/?$/.test(url.pathname)) return;
    e.preventDefault();
    var cover = overlay("below in");
    cover.firstChild.textContent = ALL[0];
    cover.getBoundingClientRect();
    cover.classList.remove("below");
    setTimeout(function () { location.assign(url.href); }, 420);
    setTimeout(function () { cover.remove(); }, 6000);
  }, true);

  // coming back with the browser's back button must not leave the cover on
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) Array.prototype.forEach.call(document.querySelectorAll(".pl"), function (x) { x.remove(); });
  });
})();
