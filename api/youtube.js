// Vercel function. Set YOUTUBE_API_KEY in the project's environment variables.
const BASE = "https://www.googleapis.com/youtube/v3/";

module.exports = async (req, res) => {
  const send = (code, body, cache) => {
    res.statusCode = code;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", cache || "no-store");
    res.end(JSON.stringify(body));
  };
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return send(500, { error: "setup" });

  const params = new URL(req.url, "http://localhost").searchParams;
  const q = (params.get("q") || "").trim().toLowerCase().slice(0, 100);
  const id = params.get("id") || "";
  const page = params.get("page") || "";
  if (page && !/^[\w-]{1,200}$/.test(page)) return send(400, { error: "bad_request" });
  if (id && !/^[\w-]{11}$/.test(id)) return send(400, { error: "bad_request" });

  async function call(path, query) {
    const r = await fetch(BASE + path + "?" + new URLSearchParams({ ...query, key }));
    const data = await r.json();
    if (!r.ok) {
      const reason = data.error?.errors?.[0]?.reason || "";
      throw new Error(/quota|rateLimit/i.test(reason) ? "quota" : "youtube");
    }
    return data;
  }
  try {
    const details = { part: "snippet,status" };
    const paging = page ? { pageToken: page } : {};
    let next = "";
    if (id) details.id = id;
    else if (q) {
      const found = await call("search", { part: "id", type: "video", q, maxResults: "50",
        safeSearch: "strict", videoEmbeddable: "true", ...paging });
      next = found.nextPageToken || "";
      const ids = found.items.map(i => i.id.videoId).filter(Boolean);
      if (!ids.length) return send(200, { items: [], next }, "s-maxage=21600");
      details.id = ids.join(",");
    } else Object.assign(details, { chart: "mostPopular", regionCode: "IN", maxResults: "50", ...paging });

    const data = await call("videos", details);
    const items = data.items.filter(v => v.status?.embeddable !== false).map(v => ({
      id: v.id, title: v.snippet.title, channel: v.snippet.channelTitle,
      description: v.snippet.description || "", tags: v.snippet.tags || [],
      thumb: v.snippet.thumbnails?.medium?.url || ""
    }));
    if (!id && !q) next = data.nextPageToken || "";
    // Cache identical requests to save the daily search allowance.
    send(200, { items, next }, "s-maxage=" + (q ? 21600 : 3600));
  } catch (e) {
    const quota = e.message === "quota";
    send(quota ? 429 : 502, { error: quota ? "quota" : "youtube" });
  }
};
