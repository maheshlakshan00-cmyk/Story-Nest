/* =========================================================
   StoryNest — main.js
   Shared UI: nav, footer, theme, bookmarks, cards, pages
   ========================================================= */

"use strict";

/* ---------- Icons (inline SVG strings) ---------- */
const ICONS = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/></svg>',
  bookmarkFill: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  arrowUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 21C7 16.5 3 13.2 3 8.9 3 6 5.2 4 7.8 4c1.7 0 3.2.9 4.2 2.3C13 4.9 14.5 4 16.2 4 18.8 4 21 6 21 8.9c0 4.3-4 7.6-9 12.1z"/></svg>'
};

/* ---------- Storage helpers ---------- */
const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
    catch { return fallback; }
  },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }
};

const THEME_KEY = "storynest_theme";
const BM_KEY = "storynest_bookmarks";

function getBookmarks() { return store.get(BM_KEY, []); }
function isBookmarked(id) { return getBookmarks().includes(id); }
function toggleBookmark(id) {
  let list = getBookmarks();
  if (list.includes(id)) list = list.filter(x => x !== id);
  else list.push(id);
  store.set(BM_KEY, list);
  document.dispatchEvent(new CustomEvent("bookmarks:changed"));
  return list.includes(id);
}

/* ---------- Theme ---------- */
function applyTheme(theme) {
  document.body.classList.toggle("theme-dark", theme === "dark");
  document.body.classList.toggle("theme-sepia", theme === "sepia");
  const btn = document.getElementById("themeToggle");
  if (btn) btn.innerHTML = (theme === "dark" || theme === "sepia") ? ICONS.sun : ICONS.moon;
  btn && btn.setAttribute("aria-label", theme === "dark" || theme === "sepia" ? "Switch to light mode" : "Switch to dark mode");
}
function cycleTheme() {
  const order = ["light", "dark", "sepia"];
  const cur = store.get(THEME_KEY, "light");
  const next = order[(order.indexOf(cur) + 1) % order.length];
  store.set(THEME_KEY, next);
  applyTheme(next);
}

/* ---------- Navbar & footer injection ---------- */
function injectNav(active) {
  const host = document.getElementById("navHost");
  if (!host) return;
  const links = [
    ["index.html", "Home", "home"],
    ["stories.html", "Explore Stories", "stories"],
    ["index.html#categories", "Categories", "categories"],
    ["index.html#popular", "Popular Stories", "popular"],
    ["index.html#about", "About Us", "about"]
  ];
  const linkHtml = links.map(([href, label, key]) =>
    `<a href="${href}" class="${active === key ? "active" : ""}">${label}</a>`).join("");
  host.innerHTML = `
  <header class="navbar">
    <div class="container nav-inner">
      <a href="index.html" class="logo" aria-label="StoryNest home">Story<span>Nest</span></a>
      <nav class="nav-links" aria-label="Main navigation">${linkHtml}</nav>
      <div class="nav-actions">
        <a class="icon-btn" href="stories.html" aria-label="Search stories">${ICONS.search}</a>
        <a class="icon-btn" href="bookmarks.html" aria-label="Bookmarks">${ICONS.bookmark}</a>
        <button class="icon-btn" id="themeToggle" aria-label="Toggle theme">${ICONS.moon}</button>
        <button class="icon-btn hamburger" id="hamburger" aria-label="Open menu" aria-expanded="false">${ICONS.menu}</button>
      </div>
    </div>
    <nav class="nav-mobile" id="navMobile" aria-label="Mobile navigation">${linkHtml}</nav>
  </header>`;

  document.getElementById("themeToggle").addEventListener("click", cycleTheme);
  const ham = document.getElementById("hamburger");
  const mobile = document.getElementById("navMobile");
  ham.addEventListener("click", () => {
    const open = mobile.classList.toggle("open");
    ham.setAttribute("aria-expanded", open);
  });
}

function injectFooter() {
  const host = document.getElementById("footerHost");
  if (!host) return;
  const cats = [...new Set(STORIES.map(s => s.genre))].slice(0, 6);
  host.innerHTML = `
  <footer class="footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <a href="index.html" class="logo">Story<span>Nest</span></a>
          <p class="footer-desc">Every story takes you somewhere. A home for original short fiction across every genre — read in minutes, remembered for years.</p>
          <div class="socials">
            <a class="icon-btn" href="#" aria-label="Twitter / X" onclick="return false;">𝕏</a>
            <a class="icon-btn" href="#" aria-label="Instagram" onclick="return false;">◎</a>
            <a class="icon-btn" href="#" aria-label="RSS feed" onclick="return false;">☰</a>
          </div>
        </div>
        <div>
          <h4>Explore</h4>
          <ul>
            <li><a href="index.html">Home</a></li>
            <li><a href="stories.html">All Stories</a></li>
            <li><a href="bookmarks.html">My Bookmarks</a></li>
            <li><a href="index.html#popular">Popular Stories</a></li>
          </ul>
        </div>
        <div>
          <h4>Categories</h4>
          <ul>${cats.map(c => `<li><a href="stories.html?genre=${encodeURIComponent(c)}">${c}</a></li>`).join("")}</ul>
        </div>
        <div>
          <h4>Company</h4>
          <ul>
            <li><a href="index.html#about">About Us</a></li>
            <li><a href="mailto:hello@storynest.example">Contact</a></li>
            <li><a href="#" onclick="return false;">Privacy Policy</a></li>
            <li><a href="#" onclick="return false;">Terms of Use</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 StoryNest. All stories are original works of fiction.</span>
        <span>Made with warmth, paper, and vanilla JavaScript.</span>
      </div>
    </div>
  </footer>`;
}

/* ---------- Card renderer ---------- */
function fmtDate(iso) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}
function storyCard(s, badge) {
  const bmd = isBookmarked(s.id);
  return `
  <article class="card reveal">
    <div class="card-cover">
      <img src="${coverFor(s.genre)}" alt="${s.genre} cover art for “${s.title}”" loading="lazy">
      ${badge ? `<span class="badge">${badge}</span>` : ""}
    </div>
    <div class="card-body">
      <span class="card-genre">${s.genre}</span>
      <h3 class="card-title"><a href="story.html?id=${s.id}">${s.title}</a></h3>
      <p class="card-desc">${s.description}</p>
      <div class="card-meta">
        <span>By ${s.author}</span><span>${s.minutes} min read</span><span>${fmtDate(s.date)}</span>
      </div>
      <div class="card-foot">
        <a class="btn btn-primary" href="story.html?id=${s.id}">Read Now</a>
        <button class="icon-btn bm-toggle" data-bm="${s.id}" aria-label="${bmd ? "Remove bookmark" : "Bookmark"} “${s.title}”" aria-pressed="${bmd}">
          ${bmd ? ICONS.bookmarkFill : ICONS.bookmark}
        </button>
      </div>
    </div>
  </article>`;
}
function bindBookmarkButtons(scope = document) {
  scope.querySelectorAll("[data-bm]").forEach(btn => {
    btn.addEventListener("click", () => {
      const nowSaved = toggleBookmark(btn.dataset.bm);
      btn.innerHTML = nowSaved ? ICONS.bookmarkFill : ICONS.bookmark;
      btn.setAttribute("aria-pressed", nowSaved);
    });
  });
}

/* ---------- Back to top & reveal ---------- */
function injectBackTop() {
  const b = document.createElement("button");
  b.className = "back-top"; b.setAttribute("aria-label", "Back to top"); b.innerHTML = ICONS.arrowUp;
  document.body.appendChild(b);
  b.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  window.addEventListener("scroll", () => {
    b.classList.toggle("show", window.scrollY > 500);
  }, { passive: true });
}
function initReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: .12 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));
}

/* ---------- Newsletter ---------- */
function bindNewsletter() {
  const form = document.getElementById("nlForm");
  if (!form) return;
  const msg = document.getElementById("nlMsg");
  form.addEventListener("submit", e => {
    e.preventDefault();
    const email = form.email.value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    if (!valid) {
      msg.textContent = "Please enter a valid email address.";
      msg.className = "nl-msg err";
      return;
    }
    const subs = store.get("storynest_subs", []);
    if (!subs.includes(email)) subs.push(email);
    store.set("storynest_subs", subs);
    form.reset();
    msg.textContent = "Welcome to the nest! Your first letter of stories arrives Sunday.";
    msg.className = "nl-msg ok";
  });
}

/* ---------- Homepage ---------- */
function initHome() {
  const featured = STORIES.filter(s => s.featured);
  const popular = [...STORIES].sort((a, b) => b.reads - a.reads).slice(0, 6);
  const recent = [...STORIES].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
  const top = popular[0];

  document.getElementById("heroArt").innerHTML = `
    <img src="assets/images/hero.svg" alt="A riverside landscape at dusk with a ferryman, the StoryNest reading mood" fetchpriority="high">
    <div class="hero-badge"><span class="dot"></span> Trending now: “${top.title}”</div>`;
  document.getElementById("heroTitle").innerHTML =
    `Discover Stories Worth <em>Getting Lost</em> In.`;
  document.getElementById("heroCta").innerHTML = `
    <a class="btn btn-primary" href="story.html?id=${top.id}">Start Reading</a>
    <a class="btn btn-ghost" href="stories.html">Explore Stories</a>`;

  const fHost = document.getElementById("featuredGrid");
  fHost.innerHTML = featured.map(s => storyCard(s)).join("");

  const catHost = document.getElementById("catGrid");
  const cats = [...new Set(STORIES.map(s => s.genre))];
  catHost.innerHTML = cats.map(c => {
    const n = STORIES.filter(s => s.genre === c).length;
    return `<a class="cat-card reveal" href="stories.html?genre=${encodeURIComponent(c)}">
      <img src="${coverFor(c)}" alt="${c} category artwork" loading="lazy">
      <span class="cat-label">${c}<span class="count">${n} ${n === 1 ? "story" : "stories"}</span></span>
    </a>`;
  }).join("");

  document.getElementById("popularGrid").innerHTML =
    popular.map(s => storyCard(s, s.trending ? "Trending" : null)).join("");

  document.getElementById("recentGrid").innerHTML =
    recent.map(s => storyCard(s, "New")).join("");
}

/* ---------- Stories (browse & search) page ---------- */
function initStoriesPage() {
  const grid = document.getElementById("resultsGrid");
  const countEl = document.getElementById("resultsCount");
  const emptyEl = document.getElementById("noResults");
  const searchInput = document.getElementById("searchInput");
  const sortSelect = document.getElementById("sortSelect");
  const chipsHost = document.getElementById("genreChips");

  const params = new URLSearchParams(location.search);
  const cats = [...new Set(STORIES.map(s => s.genre))];
  let state = {
    q: params.get("q") || "",
    genre: params.get("genre") || "All",
    sort: "newest"
  };

  chipsHost.innerHTML = ["All", ...cats].map(c =>
    `<button class="chip ${c === state.genre ? "active" : ""}" data-genre="${c}">${c}</button>`).join("");

  chipsHost.querySelectorAll(".chip").forEach(ch => {
    ch.addEventListener("click", () => {
      state.genre = ch.dataset.genre;
      chipsHost.querySelectorAll(".chip").forEach(x => x.classList.toggle("active", x === ch));
      render();
    });
  });

  searchInput.value = state.q;
  searchInput.addEventListener("input", () => { state.q = searchInput.value; render(); });
  sortSelect.addEventListener("change", () => { state.sort = sortSelect.value; render(); });

  function render() {
    let list = STORIES.slice();
    if (state.genre !== "All") list = list.filter(s => s.genre === state.genre);
    const q = state.q.trim().toLowerCase();
    if (q) {
      list = list.filter(s =>
        s.title.toLowerCase().includes(q) ||
        s.author.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.content.some(p => p.toLowerCase().includes(q)));
    }
    if (state.sort === "newest") list.sort((a, b) => b.date.localeCompare(a.date));
    else if (state.sort === "popular") list.sort((a, b) => b.reads - a.reads);
    else if (state.sort === "title") list.sort((a, b) => a.title.localeCompare(b.title));

    countEl.textContent = list.length
      ? `${list.length} ${list.length === 1 ? "story" : "stories"} found`
      : "";
    emptyEl.style.display = list.length ? "none" : "block";
    grid.innerHTML = list.map(s => storyCard(s, s.trending ? "Trending" : null)).join("");
    bindBookmarkButtons(grid);
    initReveal();
  }
  render();
}

/* ---------- Bookmarks page ---------- */
function initBookmarksPage() {
  const grid = document.getElementById("bmGrid");
  const empty = document.getElementById("bmEmpty");
  function render() {
    const list = getBookmarks()
      .map(id => STORIES.find(s => s.id === id))
      .filter(Boolean);
    if (!list.length) { empty.style.display = "block"; grid.innerHTML = ""; return; }
    empty.style.display = "none";
    grid.innerHTML = list.map(s => storyCard(s)).join("");
    bindBookmarkButtons(grid);
    initReveal();
  }
  document.addEventListener("bookmarks:changed", render);
  render();
}

/* ---------- Boot ---------- */
document.addEventListener("DOMContentLoaded", () => {
  applyTheme(store.get(THEME_KEY, "light"));
  injectNav(document.body.dataset.page || "");
  injectFooter();
  injectBackTop();
  bindNewsletter();
  document.addEventListener("bookmarks:changed", () => {
    document.querySelectorAll("[data-bm]").forEach(btn => {
      const on = isBookmarked(btn.dataset.bm);
      btn.innerHTML = on ? ICONS.bookmarkFill : ICONS.bookmark;
      btn.setAttribute("aria-pressed", on);
    });
  });

  const page = document.body.dataset.page;
  if (page === "home") { initHome(); }
  if (page === "stories") { initStoriesPage(); }
  if (page === "bookmarks") { initBookmarksPage(); }

  bindBookmarkButtons();
  initReveal();
});
