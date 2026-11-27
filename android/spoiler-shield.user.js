// ==UserScript==
// @name         Spoiler Shield for YouTube (Android)
// @version      1.0.0
// @description  Hides Doomsday spoilers on YouTube in your phone's browser
// @match        https://m.youtube.com/*
// @match        https://www.youtube.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==
// Shared defaults and keyword matching.
const DSB_DEFAULTS = {
  enabled: true, hideComments: true, hideShorts: true, blurThumbs: false,
  keywords: ["doomsday", "avengers", "avenger", "marvel", "mcu", "doctor doom", "dr doom", "doom",
    "secret wars", "russo brothers", "डूम्सडे", "एवेंजर्स", "मार्वल"]
};
function dsbBuildMatcher(words) {
  const clean = s => String(s).normalize("NFKC").toLowerCase();
  const list = words.map(w => clean(w).trim()).filter(Boolean);
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = list.map(w => w.split(/[\s.\-_:]+/).filter(Boolean).map(esc).join("[\\s.\\-_:]*"));
  const word = parts.length ? new RegExp("(?<![\\p{L}\\p{M}\\p{N}])(?:" + parts.join("|") + ")(?:['’]?s)?(?![\\p{L}\\p{M}\\p{N}])", "u") : null;
  // Catch joined hashtags such as #AvengersDoomsday
  const long = list.map(w => w.replace(/[\s.\-_:]+/g, "")).filter(w => w.length >= 6);
  return text => {
    const t = clean(text);
    if (word && word.test(t)) return true;
    return (t.match(/#[\p{L}\p{M}\p{N}_]+/gu) || []).some(tag => long.some(w => tag.includes(w)));
  };
}
const dsbStyle = document.createElement("style");
dsbStyle.textContent = "html.dsb-on ytd-rich-item-renderer:not([data-dsb=\"ok\"]),\nhtml.dsb-on ytd-video-renderer:not([data-dsb=\"ok\"]),\nhtml.dsb-on ytd-compact-video-renderer:not([data-dsb=\"ok\"]),\nhtml.dsb-on ytd-grid-video-renderer:not([data-dsb=\"ok\"]),\nhtml.dsb-on ytd-playlist-video-renderer:not([data-dsb=\"ok\"]),\nhtml.dsb-on ytd-playlist-panel-video-renderer:not([data-dsb=\"ok\"]),\nhtml.dsb-on ytd-playlist-renderer:not([data-dsb=\"ok\"]),\nhtml.dsb-on ytd-radio-renderer:not([data-dsb=\"ok\"]),\nhtml.dsb-on ytd-movie-renderer:not([data-dsb=\"ok\"]),\nhtml.dsb-on ytd-reel-item-renderer:not([data-dsb=\"ok\"]),\nhtml.dsb-on yt-lockup-view-model:not([data-dsb=\"ok\"]),\nhtml.dsb-on ytm-shorts-lockup-view-model:not([data-dsb=\"ok\"]),\nhtml.dsb-on ytd-post-renderer:not([data-dsb=\"ok\"]),\nhtml.dsb-on ytd-notification-renderer:not([data-dsb=\"ok\"]),\nhtml.dsb-on ytd-universal-watch-card-renderer:not([data-dsb=\"ok\"]),\nhtml.dsb-on ytd-channel-renderer:not([data-dsb=\"ok\"]),\nhtml.dsb-on ytd-horizontal-card-list-renderer:not([data-dsb=\"ok\"]),\nhtml.dsb-on ytd-reel-shelf-renderer:not([data-dsb=\"ok\"]),\nhtml.dsb-on yt-searchbox [role=option]:not([data-dsb=\"ok\"]),\nhtml.dsb-on .sbsb_c:not([data-dsb=\"ok\"]),\nhtml.dsb-on ytm-video-with-context-renderer:not([data-dsb=\"ok\"]),\nhtml.dsb-on ytm-rich-item-renderer:not([data-dsb=\"ok\"]),\nhtml.dsb-on ytm-compact-video-renderer:not([data-dsb=\"ok\"]) { visibility: hidden !important; }\nhtml.dsb-on ytd-rich-item-renderer[data-dsb=\"hide\"],\nhtml.dsb-on ytd-video-renderer[data-dsb=\"hide\"],\nhtml.dsb-on ytd-compact-video-renderer[data-dsb=\"hide\"],\nhtml.dsb-on ytd-grid-video-renderer[data-dsb=\"hide\"],\nhtml.dsb-on ytd-playlist-video-renderer[data-dsb=\"hide\"],\nhtml.dsb-on ytd-playlist-panel-video-renderer[data-dsb=\"hide\"],\nhtml.dsb-on ytd-playlist-renderer[data-dsb=\"hide\"],\nhtml.dsb-on ytd-radio-renderer[data-dsb=\"hide\"],\nhtml.dsb-on ytd-movie-renderer[data-dsb=\"hide\"],\nhtml.dsb-on ytd-reel-item-renderer[data-dsb=\"hide\"],\nhtml.dsb-on yt-lockup-view-model[data-dsb=\"hide\"],\nhtml.dsb-on ytm-shorts-lockup-view-model[data-dsb=\"hide\"],\nhtml.dsb-on ytd-post-renderer[data-dsb=\"hide\"],\nhtml.dsb-on ytd-notification-renderer[data-dsb=\"hide\"],\nhtml.dsb-on ytd-universal-watch-card-renderer[data-dsb=\"hide\"],\nhtml.dsb-on ytd-channel-renderer[data-dsb=\"hide\"],\nhtml.dsb-on ytd-horizontal-card-list-renderer[data-dsb=\"hide\"],\nhtml.dsb-on ytd-reel-shelf-renderer[data-dsb=\"hide\"],\nhtml.dsb-on yt-searchbox [role=option][data-dsb=\"hide\"],\nhtml.dsb-on .sbsb_c[data-dsb=\"hide\"],\nhtml.dsb-on ytm-video-with-context-renderer[data-dsb=\"hide\"],\nhtml.dsb-on ytm-rich-item-renderer[data-dsb=\"hide\"],\nhtml.dsb-on ytm-compact-video-renderer[data-dsb=\"hide\"] { display: none !important; }\nhtml.dsb-on ytd-rich-item-renderer:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on ytd-video-renderer:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on ytd-compact-video-renderer:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on ytd-grid-video-renderer:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on ytd-playlist-video-renderer:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on ytd-playlist-panel-video-renderer:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on ytd-playlist-renderer:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on ytd-radio-renderer:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on ytd-movie-renderer:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on ytd-reel-item-renderer:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on yt-lockup-view-model:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on ytm-shorts-lockup-view-model:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on ytd-post-renderer:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on ytd-notification-renderer:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on ytd-universal-watch-card-renderer:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on ytd-channel-renderer:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on ytd-horizontal-card-list-renderer:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on ytd-reel-shelf-renderer:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on yt-searchbox [role=option]:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on .sbsb_c:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on ytm-video-with-context-renderer:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on ytm-rich-item-renderer:not([data-dsb=\"ok\"]) *,\nhtml.dsb-on ytm-compact-video-renderer:not([data-dsb=\"ok\"]) * { visibility: hidden !important; }\nhtml.dsb-comments ytd-comments, html.dsb-comments #comments, html.dsb-comments ytd-live-chat-frame,\nhtml.dsb-comments ytm-comment-section-renderer, html.dsb-comments ytm-comments-entry-point-header-renderer { display: none !important; }\nhtml.dsb-shorts ytd-reel-shelf-renderer, html.dsb-shorts ytd-rich-shelf-renderer[is-shorts],\nhtml.dsb-shorts ytm-shorts-lockup-view-model, html.dsb-shorts ytm-reel-shelf-renderer,\nhtml.dsb-shorts a[title=\"Shorts\"], html.dsb-shorts ytd-guide-entry-renderer:has(a[title=\"Shorts\"]) { display: none !important; }\nhtml.dsb-on .ytp-endscreen-content, html.dsb-on .ytp-videowall-still, html.dsb-on .ytp-ce-element,\nhtml.dsb-on .ytp-fullscreen-grid, html.dsb-on .ytp-autonav-endscreen, html.dsb-on .ytp-pause-overlay { display: none !important; }\nhtml.dsb-blur ytd-thumbnail img, html.dsb-blur yt-thumbnail-view-model img, html.dsb-blur .ytp-cued-thumbnail-overlay-image { filter: blur(24px) !important; }\nhtml.dsb-block video, html.dsb-block #movie_player, html.dsb-block ytd-watch-metadata, html.dsb-block ytd-reel-video-renderer { visibility: hidden !important; }\nhtml.dsb-block #movie_player * { visibility: hidden !important; }\n#dsb-overlay { position: fixed; z-index: 2147483647; left: 50%; top: 35%; transform: translate(-50%,-50%); width: min(90vw,420px);\n  background: #111; color: #fff; padding: 24px; border-radius: 12px; text-align: center; font: 16px sans-serif; }\n#dsb-overlay button { margin: 6px; padding: 8px 14px; cursor: pointer; }\nhtml.dsb-on ytm-reel-item-renderer:not([data-dsb=\"ok\"]), html.dsb-on ytm-reel-item-renderer:not([data-dsb=\"ok\"]) * { visibility: hidden !important; }\nhtml.dsb-on ytm-reel-item-renderer[data-dsb=\"hide\"] { display: none !important; }\nhtml.dsb-on ytm-playlist-video-renderer:not([data-dsb=\"ok\"]), html.dsb-on ytm-playlist-video-renderer:not([data-dsb=\"ok\"]) * { visibility: hidden !important; }\nhtml.dsb-on ytm-playlist-video-renderer[data-dsb=\"hide\"] { display: none !important; }\nhtml.dsb-on ytm-playlist-panel-video-renderer:not([data-dsb=\"ok\"]), html.dsb-on ytm-playlist-panel-video-renderer:not([data-dsb=\"ok\"]) * { visibility: hidden !important; }\nhtml.dsb-on ytm-playlist-panel-video-renderer[data-dsb=\"hide\"] { display: none !important; }\nhtml.dsb-on ytm-compact-playlist-renderer:not([data-dsb=\"ok\"]), html.dsb-on ytm-compact-playlist-renderer:not([data-dsb=\"ok\"]) * { visibility: hidden !important; }\nhtml.dsb-on ytm-compact-playlist-renderer[data-dsb=\"hide\"] { display: none !important; }\nhtml.dsb-on ytm-compact-radio-renderer:not([data-dsb=\"ok\"]), html.dsb-on ytm-compact-radio-renderer:not([data-dsb=\"ok\"]) * { visibility: hidden !important; }\nhtml.dsb-on ytm-compact-radio-renderer[data-dsb=\"hide\"] { display: none !important; }\nhtml.dsb-on ytm-post-renderer:not([data-dsb=\"ok\"]), html.dsb-on ytm-post-renderer:not([data-dsb=\"ok\"]) * { visibility: hidden !important; }\nhtml.dsb-on ytm-post-renderer[data-dsb=\"hide\"] { display: none !important; }\nhtml.dsb-on ytm-backstage-post-renderer:not([data-dsb=\"ok\"]), html.dsb-on ytm-backstage-post-renderer:not([data-dsb=\"ok\"]) * { visibility: hidden !important; }\nhtml.dsb-on ytm-backstage-post-renderer[data-dsb=\"hide\"] { display: none !important; }\nhtml.dsb-on .ytSuggestionComponentSuggestion:not([data-dsb=\"ok\"]), html.dsb-on .ytSuggestionComponentSuggestion:not([data-dsb=\"ok\"]) * { visibility: hidden !important; }\nhtml.dsb-on .ytSuggestionComponentSuggestion[data-dsb=\"hide\"] { display: none !important; }\nhtml.dsb-blur ytm-thumbnail-cover img, html.dsb-blur .video-thumbnail-img, html.dsb-blur ytm-media-item img { filter: blur(24px) !important; }\n";
document.documentElement.append(dsbStyle);
(() => {
  const CARDS = [
    "ytd-rich-item-renderer", "ytd-video-renderer", "ytd-compact-video-renderer", "ytd-grid-video-renderer",
    "ytd-playlist-video-renderer", "ytd-playlist-panel-video-renderer", "ytd-playlist-renderer", "ytd-radio-renderer",
    "ytd-movie-renderer", "ytd-reel-item-renderer", "yt-lockup-view-model", "ytm-shorts-lockup-view-model",
    "ytd-post-renderer", "ytd-notification-renderer", "ytd-universal-watch-card-renderer", "ytd-channel-renderer",
    "ytd-horizontal-card-list-renderer", "ytd-reel-shelf-renderer", "yt-searchbox [role=option]", ".sbsb_c",
    "ytm-video-with-context-renderer", "ytm-rich-item-renderer", "ytm-compact-video-renderer", "ytm-reel-item-renderer", "ytm-playlist-video-renderer", "ytm-playlist-panel-video-renderer", "ytm-compact-playlist-renderer", "ytm-compact-radio-renderer", "ytm-post-renderer", "ytm-backstage-post-renderer", ".ytSuggestionComponentSuggestion"
  ].join(",");
  const root = document.documentElement;
  let cfg = DSB_DEFAULTS, matches = dsbBuildMatcher(cfg.keywords);
  let allowed = null, overlay = null, queued = false;
  // Cards stay invisible until checked, so spoilers don't flash on screen.
  root.classList.add("dsb-on", "dsb-comments", "dsb-shorts");

  function textOf(el) {
    let s = el.textContent || "";
    for (const n of [el, ...el.querySelectorAll("[title],[aria-label],img[alt]")])
      s += " \n " + ["title", "aria-label", "alt"].map(a => n.getAttribute(a) || "").join(" ");
    return s;
  }
  function videoId() {
    if (location.pathname === "/watch") return new URLSearchParams(location.search).get("v");
    const m = location.pathname.match(/^\/(?:shorts|live)\/([^/?]+)/);
    return m ? m[1] : null;
  }
  // Returns "safe", "spoiler" or "checking" for the open video.
  function playerState() {
    const id = videoId();
    if (!id || id === allowed) return "safe";
    if (location.pathname.startsWith("/shorts/")) return cfg.hideShorts ? "spoiler" : matches(document.title) ? "spoiler" : "safe";
    const flexy = document.querySelector("ytd-watch-flexy");
    if (flexy && flexy.getAttribute("video-id") !== id) return "checking";
    const title = document.querySelector("ytd-watch-metadata h1, .slim-video-information-title, ytm-slim-video-metadata-section-renderer h2");
    if (!title || !title.textContent.trim()) return "checking";
    const channel = document.querySelector("ytd-watch-metadata ytd-channel-name, .slim-owner-channel-name");
    return matches(title.textContent + " \n " + (channel ? channel.textContent : "")) ? "spoiler" : "safe";
  }
  function guard() {
    const state = cfg.enabled ? playerState() : "safe";
    root.classList.toggle("dsb-block", state !== "safe");
    if (state === "safe") { if (overlay) overlay.remove(); overlay = null; return; }
    document.querySelectorAll("video").forEach(v => v.pause());
    if (!document.body) return;
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "dsb-overlay";
      const msg = document.createElement("p");
      const back = document.createElement("button");
      back.textContent = "Go to home";
      back.onclick = () => location.assign("/");
      const show = document.createElement("button");
      show.textContent = "Show anyway";
      show.onclick = () => {
        if (!confirm("This may contain spoilers. Show it?")) return;
        allowed = videoId(); guard();
        const v = document.querySelector("video"); if (v) v.play();
      };
      overlay.append(msg, back, show);
      document.body.append(overlay);
    }
    const text = state === "spoiler" ? "🛡️ Blocked: possible spoiler" : "🛡️ Checking this video…";
    if (overlay.firstChild.textContent !== text) overlay.firstChild.textContent = text;
  }
  function scan() {
    queued = false;
    if (cfg.enabled) for (const el of document.querySelectorAll(CARDS)) {
      const text = textOf(el);
      const state = !text.trim() ? null : matches(text) ? "hide" : "ok";
      if (state === null) el.removeAttribute("data-dsb");
      else if (el.getAttribute("data-dsb") !== state) el.setAttribute("data-dsb", state);
    }
    guard();
  }
  function queue() { if (!queued) { queued = true; setTimeout(scan, 50); } }
  function apply(next) {
    cfg = { ...DSB_DEFAULTS, ...next };
    matches = dsbBuildMatcher(cfg.keywords);
    root.classList.toggle("dsb-on", cfg.enabled);
    root.classList.toggle("dsb-comments", cfg.enabled && cfg.hideComments);
    root.classList.toggle("dsb-shorts", cfg.enabled && cfg.hideShorts);
    root.classList.toggle("dsb-blur", cfg.enabled && cfg.blurThumbs);
    queue();
  }
  apply(DSB_DEFAULTS);
  // Recheck on any change: YouTube reuses cards for different videos.
  new MutationObserver(queue).observe(root, { childList: true, subtree: true, characterData: true,
    attributes: true, attributeFilter: ["title", "aria-label", "alt", "video-id", "href"] });
  document.addEventListener("play", guard, true);
  document.addEventListener("yt-navigate-finish", queue);
  setInterval(scan, 1000);
})();
