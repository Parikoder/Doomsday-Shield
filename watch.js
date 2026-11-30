const $ = id => document.getElementById(id);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} }
};
let items = [], matches, player = null, current = null, request = 0;
let nextPage = "", activeQuery = "";

function buildMatcher() {
  matches = dsbBuildMatcher(DSB_DEFAULTS.keywords.concat($("words").value.split("\n")));
}
// Anything matching in the title, channel, tags or description is blocked.
const isSpoiler = v => matches([v.title, v.channel, v.tags.join(" \n "), v.description].join(" \n "));

function closePlayer() {
  if (player && player.destroy) player.destroy();
  player = current = null;
  $("frame").replaceChildren();
  $("player-box").hidden = true;
}
function play(v) {
  if (isSpoiler(v)) return;
  closePlayer();
  current = v;
  $("player-box").hidden = false;
  const frame = document.createElement("iframe");
  frame.id = "yt";
  frame.title = "YouTube video player";
  frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  frame.allowFullscreen = true;
  frame.src = "https://www.youtube.com/embed/" + encodeURIComponent(v.id) +
    "?rel=0&playsinline=1&enablejsapi=1&origin=" + encodeURIComponent(location.origin);
  $("frame").append(frame);
  const attach = () => {
    if (current !== v) return;
    // Close at the end so end-screen suggestions don't stay on screen.
    player = new YT.Player(frame, { events: { onStateChange: e => { if (e.data === 0) closePlayer(); } } });
  };
  if (window.YT && YT.Player) attach();
  else {
    window.onYouTubeIframeAPIReady = attach;
    if (!$("yt-api")) {
      const s = document.createElement("script");
      s.id = "yt-api"; s.src = "https://www.youtube.com/iframe_api";
      document.head.append(s);
    }
  }
  $("player-box").scrollIntoView();
}
function render() {
  const safe = items.filter(v => !isSpoiler(v));
  $("grid").replaceChildren(...safe.map(v => {
    const card = document.createElement("button");
    card.className = "card"; card.type = "button";
    const box = document.createElement("span"); box.className = "thumb";
    const img = document.createElement("img"); img.src = v.thumb; img.alt = ""; img.loading = "lazy";
    box.append(img);
    const title = document.createElement("b"); title.textContent = v.title;
    const channel = document.createElement("span"); channel.className = "muted"; channel.textContent = v.channel;
    card.append(box, title, channel);
    card.onclick = () => play(v);
    return card;
  }));
  const hidden = items.length - safe.length;
  $("status").textContent = !items.length ? "No videos found." :
    safe.length + " videos shown" + (hidden ? ", " + hidden + " hidden as possible spoilers." : ".");
}
const ERRORS = {
  setup: "Setup needed: add YOUTUBE_API_KEY in Vercel, then redeploy.",
  quota: "The YouTube limit has been reached. Try again after it resets at midnight Pacific Time."
};
function linkId(text) {
  const m = text.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^\s#]*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})/);
  return m ? m[1] : null;
}
async function load(query, page = "") {
  const mine = ++request;
  $("more").disabled = true;
  if (!page) {
    closePlayer();
    items = []; nextPage = ""; activeQuery = query;
    $("grid").replaceChildren(); $("more").hidden = true;
  }
  $("status").textContent = "Loading…";
  const id = linkId(query);
  const search = new URLSearchParams(id ? { id } : query ? { q: query } : {});
  if (page) search.set("page", page);
  const params = search.size ? "?" + search : "";
  try {
    const r = await fetch("/api/youtube" + params);
    const data = await r.json();
    if (mine !== request) return;
    if (!r.ok) { $("status").textContent = ERRORS[data.error] || "Couldn't load videos. Try again."; return; }
    const seen = new Set(items.map(v => v.id));
    items = items.concat(data.items.filter(v => !seen.has(v.id)));
    nextPage = data.next || "";
    $("more").hidden = !nextPage;
    render();
    if (id && !page && items[0]) {
      if (isSpoiler(items[0])) $("status").textContent = "That video is blocked as a possible spoiler.";
      else play(items[0]);
    }
  } catch {
    if (mine === request) $("status").textContent = "Couldn't load videos. Check your connection and deployment.";
  } finally {
    if (mine === request) $("more").disabled = false;
  }
}
$("words").value = store.get("dsb-words") || "";
$("blur").checked = store.get("dsb-blur") !== "off";
$("grid").classList.toggle("blur", $("blur").checked);
buildMatcher();
$("blur").onchange = () => {
  $("grid").classList.toggle("blur", $("blur").checked);
  store.set("dsb-blur", $("blur").checked ? "on" : "off");
};
$("words").oninput = () => {
  store.set("dsb-words", $("words").value);
  buildMatcher();
  if (current && isSpoiler(current)) closePlayer();
  if (items.length) render();
};
$("close").onclick = closePlayer;
$("more").onclick = () => load(activeQuery, nextPage);
$("search").onsubmit = e => { e.preventDefault(); load($("q").value.trim()); };
load("");
