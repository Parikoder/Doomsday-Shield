const boxes = ["enabled", "hideComments", "hideShorts", "blurThumbs"];
const $ = id => document.getElementById(id);
function save() {
  const data = { keywords: $("keywords").value.split("\n").map(s => s.trim()).filter(Boolean) };
  boxes.forEach(k => data[k] = $(k).checked);
  chrome.storage.local.set(data, () => $("status").textContent = chrome.runtime.lastError ? "Couldn't save. Try again." : "Saved ✓");
}
chrome.storage.local.get(DSB_DEFAULTS, c => {
  boxes.forEach(k => $(k).checked = c[k]);
  $("keywords").value = c.keywords.join("\n");
  boxes.forEach(k => $(k).addEventListener("change", save));
  $("keywords").addEventListener("input", save);
});
