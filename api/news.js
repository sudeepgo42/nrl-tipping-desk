// Vercel serverless route: relays the Zero Tackle RSS feed, which sends no CORS
// header, so the news panel does not depend on free public relays.
//
// The address is fixed on purpose. Accepting a URL from the caller would turn
// this into an open proxy.
//
// CommonJS in a .js file on purpose. See the note in fixtures.js.

module.exports = async (req, res) => {
  try {
    const upstream = await fetch("https://www.zerotackle.com/feed/", {
      headers: { "User-Agent": "nrl-tipping-desk" },
      signal: AbortSignal.timeout(8000)
    });
    if (!upstream.ok) {
      return res.status(502).json({ error: `upstream ${upstream.status}` });
    }
    const xml = await upstream.text();
    if (!xml.includes("<item>")) {
      return res.status(502).json({ error: "no news items in upstream payload" });
    }
    res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=3600");
    return res.status(200).send(xml);
  } catch (e) {
    return res.status(504).json({ error: e.message });
  }
};
