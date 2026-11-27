(() => {
  const CARDS = [
    "ytd-rich-item-renderer", "ytd-video-renderer", "ytd-compact-video-renderer", "ytd-grid-video-renderer",
    "ytd-playlist-video-renderer", "ytd-playlist-panel-video-renderer", "ytd-playlist-renderer", "ytd-radio-renderer",
    "ytd-movie-renderer", "ytd-reel-item-renderer", "yt-lockup-view-model", "ytm-shorts-lockup-view-model",
    "ytd-post-renderer", "ytd-notification-renderer", "ytd-universal-watch-card-renderer", "ytd-channel-renderer",
    "ytd-horizontal-card-list-renderer", "ytd-reel-shelf-renderer", "yt-searchbox [role=option]", ".sbsb_c",
    "ytm-video-with-context-renderer", "ytm-rich-item-renderer", "ytm-compact-video-renderer"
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
    const title = document.querySelector("ytd-watch-metadata h1, .slim-video-information-title");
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
  chrome.storage.local.get(DSB_DEFAULTS, apply);
  chrome.storage.onChanged.addListener(() => chrome.storage.local.get(DSB_DEFAULTS, apply));
  // Recheck on any change: YouTube reuses cards for different videos.
  new MutationObserver(queue).observe(root, { childList: true, subtree: true, characterData: true,
    attributes: true, attributeFilter: ["title", "aria-label", "alt", "video-id", "href"] });
  document.addEventListener("play", guard, true);
  document.addEventListener("yt-navigate-finish", queue);
  setInterval(scan, 1000);
})();
