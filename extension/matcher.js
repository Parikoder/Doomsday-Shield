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
