// Best-effort limit per visitor, kept in Cloudflare's cache at the nearest location.
// It slows down a script; it is not a security control. The hard stops are the monthly limit of the Claude account and the free daily allowance on Cloudflare.
export async function overLimit(request, name, perMinute, perDay) {
  if (typeof caches === "undefined" || !caches.default) return false;
  const ip = request.headers.get("CF-Connecting-IP") || "local";
  const now = Date.now();
  const windows = [["m", Math.floor(now / 60000), perMinute, 60], ["d", Math.floor(now / 86400000), perDay, 86400]];
  for (const [kind, slot, max, ttl] of windows) {
    const key = new Request(`https://limit.internal/${name}/${kind}/${slot}/${encodeURIComponent(ip)}`);
    const hit = await caches.default.match(key);
    const n = hit ? Number(await hit.text()) : 0;
    if (n >= max) return true;
    await caches.default.put(key, new Response(String(n + 1), { headers: { "Cache-Control": `max-age=${ttl}` } }));
  }
  return false;
}
