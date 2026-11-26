// Only Final Life episodes.
const LIFE_RE = /\bfinal\s*life\b/i;

const CARD_SELECTORS = [
  "ytd-rich-item-renderer",
  "ytd-video-renderer",
  "ytd-compact-video-renderer",
  "ytd-grid-video-renderer",
  "ytd-playlist-video-renderer",
  "ytd-playlist-panel-video-renderer",
  "ytd-reel-item-renderer",
  "yt-lockup-view-model",
  "ytm-video-with-context-renderer",
  "ytm-compact-video-renderer",
].join(",");

const TITLE_SELECTORS = [
  "#video-title",
  "#video-title-link",
  "a[title]",
  "h3",
  "[aria-label]",
].join(",");

const PREVIEW_SELECTORS = "ytd-video-preview, #video-preview, #inline-player, #inline-preview-player";

const root = document.documentElement;

// Video IDs known to be spoilers (collected from matching thumbnails), so the
// watch page can be locked down the instant the URL changes — before YouTube
// has rendered the new title.
const spoilerIds = new Set(JSON.parse(sessionStorage.getItem("lsh-ids-v2") || "[]"));
function rememberId(id) {
  if (!id || spoilerIds.has(id)) return;
  spoilerIds.add(id);
  try { sessionStorage.setItem("lsh-ids-v2", JSON.stringify([...spoilerIds])); } catch {}
}
function idFromHref(href) {
  try {
    const u = new URL(href, location.origin);
    return u.searchParams.get("v") || (u.pathname.match(/^\/(?:shorts|live)\/([\w-]+)/) || [])[1];
  } catch { return null; }
}

function cardTitle(card) {
  let text = "";
  card.querySelectorAll(TITLE_SELECTORS).forEach((el) => {
    text += " " + (el.getAttribute("title") || "") + " " +
      (el.getAttribute("aria-label") || "") + " " + (el.textContent || "");
  });
  return text;
}

function isWatchPage() {
  return location.pathname === "/watch" || location.pathname.startsWith("/live/");
}

function watchIsSpoiler() {
  const id = idFromHref(location.href);
  if (spoilerIds.has(id)) return true;
  // Only trust the on-page title once it belongs to the current video.
  const flexy = document.querySelector("ytd-watch-flexy");
  const h1 = document.querySelector("ytd-watch-metadata h1, h1.ytd-watch-metadata");
  if (flexy && flexy.getAttribute("video-id") === id && h1) return LIFE_RE.test(h1.textContent);
  return LIFE_RE.test(document.title);
}

function scan() {
  document.querySelectorAll(CARD_SELECTORS).forEach((card) => {
    const hit = LIFE_RE.test(cardTitle(card));
    card.classList.toggle("lsh-spoiler", hit);
    const link = hit && card.querySelector('a[href*="watch?v="], a[href^="/shorts/"]');
    if (link) rememberId(idFromHref(link.href));
  });

  const id = idFromHref(location.href);
  const locked = lockId && (id === lockId || !isWatchPage());
  root.classList.toggle("lsh-watch", Boolean(locked) || (isWatchPage() && watchIsSpoiler()));
}

// ID of a spoiler video whose link was just clicked; held until navigation finishes.
let lockId = null;

let pending = false;
function schedule() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    scan();
  });
}

// Hover previews play in a shared player that may live outside the card, so
// track which card the mouse is over and flag the whole page while it's a spoiler.
document.addEventListener("mouseover", (e) => {
  const t = e.target;
  if (!(t instanceof Element)) return;
  const card = t.closest(CARD_SELECTORS);
  if (card) root.classList.toggle("lsh-preview", card.classList.contains("lsh-spoiler"));
  else if (!t.closest(PREVIEW_SELECTORS)) root.classList.remove("lsh-preview");
}, true);

// Clicking a spoiler card: lock the player immediately, before navigation finishes.
document.addEventListener("click", (e) => {
  const link = e.target instanceof Element && e.target.closest("a[href]");
  const card = link && link.closest(CARD_SELECTORS);
  if (card && card.classList.contains("lsh-spoiler")) {
    lockId = idFromHref(link.href);
    if (lockId) root.classList.add("lsh-watch");
  }
}, true);

new MutationObserver(schedule).observe(document, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ["title", "aria-label", "video-id"],
});
for (const ev of ["yt-navigate-start", "popstate"]) window.addEventListener(ev, schedule);
window.addEventListener("yt-navigate-finish", () => {
  lockId = null;
  scan();
});
scan();
