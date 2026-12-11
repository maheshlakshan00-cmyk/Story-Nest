/* =========================================================
   StoryNest — reader.js
   Dedicated story reading page
   ========================================================= */

"use strict";

const READER_KEY = "storynest_reader";
const readerDefaults = { size: "md", theme: "paper", width: "narrow" };
const sizes = { sm: "1.02rem", md: "1.16rem", lg: "1.32rem", xl: "1.5rem" };
let speech = null; // current SpeechSynthesisUtterance

function readerPrefs() { return Object.assign({}, readerDefaults, store.get(READER_KEY, {})); }
function savePrefs(p) { store.set(READER_KEY, p); }

function applyReaderPrefs(p) {
  document.documentElement.style.setProperty("--reader-size", sizes[p.size]);
  const rc = document.getElementById("readerContent");
  rc.classList.toggle("theme-dark-text", false);
  // Reading theme applies to the article surface
  const shell = document.querySelector(".reader-shell");
  shell.classList.remove("rtheme-dark", "rtheme-sepia");
  document.body.classList.toggle("reader-dark", p.theme === "dark");
  document.body.classList.toggle("reader-sepia", p.theme === "sepia");
  shell.classList.toggle("width-medium", p.width === "medium");
  shell.classList.toggle("width-wide", p.width === "wide");

  document.querySelectorAll("[data-rsize]").forEach(b => b.classList.toggle("active", b.dataset.rsize === p.size));
  document.querySelectorAll("[data-rtheme]").forEach(b => b.classList.toggle("active", b.dataset.rtheme === p.theme));
  document.querySelectorAll("[data-rwidth]").forEach(b => b.classList.toggle("active", b.dataset.rwidth === p.width));
}

function initReader() {
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const idx = STORIES.findIndex(s => s.id === id);
  const shell = document.getElementById("readerShell");

  if (idx === -1) {
    shell.innerHTML = `
      <div class="bm-empty">
        <h2>Story not found</h2>
        <p>The story you're looking for doesn't exist or was moved.</p>
        <a class="btn btn-primary" href="stories.html">Browse all stories</a>
      </div>`;
    return;
  }

  const story = STORIES[idx];
  const prev = STORIES[(idx - 1 + STORIES.length) % STORIES.length];
  const next = STORIES[(idx + 1) % STORIES.length];

  /* Track "reads" lightly for popularity sorting */
  const views = store.get("storynest_views", {});
  views[story.id] = (views[story.id] || 0) + 1;
  store.set("storynest_views", views);

  document.title = `${story.title} — StoryNest`;
  shell.innerHTML = `
    <div class="reader-top">
      <a class="btn btn-ghost" href="stories.html">← Back to stories</a>
      <div class="reader-tools" role="toolbar" aria-label="Reading tools">
        <div class="tool-group" aria-label="Font size">
          <button data-rsize="sm" title="Small font">A−</button>
          <button data-rsize="md" title="Medium font">A</button>
          <button data-rsize="lg" title="Large font">A+</button>
          <button data-rsize="xl" title="Extra large font">A++</button>
        </div>
        <div class="tool-group" aria-label="Reading theme">
          <button data-rtheme="paper" title="Light theme">Light</button>
          <button data-rtheme="dark" title="Dark theme">Dark</button>
          <button data-rtheme="sepia" title="Sepia theme">Sepia</button>
        </div>
        <div class="tool-group" aria-label="Reading width">
          <button data-rwidth="narrow" title="Narrow column">Narrow</button>
          <button data-rwidth="medium" title="Medium column">Medium</button>
          <button data-rwidth="wide" title="Wide column">Wide</button>
        </div>
        <div class="tool-group" aria-label="Audio">
          <button id="ttsPlay" title="Listen to this story">▶ Listen</button>
          <button id="ttsStop" title="Stop reading aloud" disabled>■ Stop</button>
        </div>
        <button class="icon-btn" id="readerBm" aria-label="Bookmark this story"></button>
        <button class="icon-btn" id="copyLink" aria-label="Copy story link">🔗</button>
        <button class="icon-btn" id="shareBtn" aria-label="Share this story">↗</button>
      </div>
    </div>

    <header class="reader-head">
      <span class="card-genre">${story.genre}</span>
      <h1>${story.title}</h1>
      <p class="reader-byline">by <strong>${story.author}</strong> · ${fmtDate(story.date)} · ${story.minutes} min read · ${story.reads.toLocaleString()} reads</p>
      <img class="reader-cover" src="${coverFor(story.genre)}" alt="${story.genre} cover art for “${story.title}”">
    </header>

    <article class="reader-content" id="readerContent">
      ${story.content.map(p => `<p>${p}</p>`).join("")}
      <p class="reader-end">The End</p>
    </article>

    <nav class="reader-nav" aria-label="Story navigation">
      <a href="story.html?id=${prev.id}">
        <div class="dir">← Previous story</div>
        <div class="ttl">${prev.title}</div>
      </a>
      <a class="next" href="story.html?id=${next.id}">
        <div class="dir">Next story →</div>
        <div class="ttl">${next.title}</div>
      </a>
    </nav>`;

  /* ----- Preferences ----- */
  let prefs = readerPrefs();
  applyReaderPrefs(prefs);
  document.querySelectorAll("[data-rsize]").forEach(b => b.addEventListener("click", () => { prefs.size = b.dataset.rsize; savePrefs(prefs); applyReaderPrefs(prefs); }));
  document.querySelectorAll("[data-rtheme]").forEach(b => b.addEventListener("click", () => { prefs.theme = b.dataset.rtheme; savePrefs(prefs); applyReaderPrefs(prefs); }));
  document.querySelectorAll("[data-rwidth]").forEach(b => b.addEventListener("click", () => { prefs.width = b.dataset.rwidth; savePrefs(prefs); applyReaderPrefs(prefs); }));

  /* ----- Bookmark ----- */
  const bmBtn = document.getElementById("readerBm");
  const paintBm = () => { bmBtn.innerHTML = isBookmarked(story.id) ? ICONS.bookmarkFill : ICONS.bookmark; };
  paintBm();
  bmBtn.addEventListener("click", () => { toggleBookmark(story.id); paintBm(); });

  /* ----- Copy link ----- */
  document.getElementById("copyLink").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      toast("Link copied to clipboard");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = location.href; document.body.appendChild(ta);
      ta.select(); document.execCommand("copy"); ta.remove();
      toast("Link copied to clipboard");
    }
  });

  /* ----- Share ----- */
  document.getElementById("shareBtn").addEventListener("click", async () => {
    const data = { title: story.title, text: `“${story.title}” by ${story.author} — read it on StoryNest`, url: location.href };
    if (navigator.share) {
      try { await navigator.share(data); } catch {}
    } else {
      toast("Sharing is not supported here — link copied instead");
      try { await navigator.clipboard.writeText(location.href); } catch {}
    }
  });

  /* ----- Reading progress ----- */
  const bar = document.getElementById("progressBar");
  const onScroll = () => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (total > 0 ? (window.scrollY / total) * 100 : 0) + "%";
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ----- Text to speech ----- */
  const playBtn = document.getElementById("ttsPlay");
  const stopBtn = document.getElementById("ttsStop");
  playBtn.addEventListener("click", () => {
    if (!("speechSynthesis" in window)) { toast("Text-to-speech is not supported in this browser"); return; }
    window.speechSynthesis.cancel();
    speech = new SpeechSynthesisUtterance(`${story.title}. By ${story.author}. ${story.content.join(" ")}`);
    speech.rate = 0.98;
    speech.onend = speech.onerror = () => { playBtn.disabled = false; stopBtn.disabled = true; };
    window.speechSynthesis.speak(speech);
    playBtn.disabled = true; stopBtn.disabled = false;
  });
  stopBtn.addEventListener("click", () => {
    window.speechSynthesis.cancel();
    playBtn.disabled = false; stopBtn.disabled = true;
  });
  window.addEventListener("beforeunload", () => window.speechSynthesis && window.speechSynthesis.cancel());
}

/* ----- tiny toast ----- */
function toast(msg) {
  let t = document.getElementById("snToast");
  if (!t) {
    t = document.createElement("div");
    t.id = "snToast";
    t.style.cssText = "position:fixed;left:50%;bottom:1.6rem;transform:translateX(-50%);background:var(--ink);color:var(--bg);padding:.7rem 1.3rem;border-radius:999px;font-size:.88rem;z-index:300;box-shadow:var(--shadow-lg);opacity:0;transition:opacity .3s;pointer-events:none;";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.opacity = "1";
  clearTimeout(t._h);
  t._h = setTimeout(() => { t.style.opacity = "0"; }, 2200);
}

document.addEventListener("DOMContentLoaded", initReader);
