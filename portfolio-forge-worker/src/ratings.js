// Aggregate star rating kept in KV: one vote per user (re-voting replaces it). Counts are approximate under
// concurrent writes, which is fine for a public badge. Nothing is shown until enough real votes exist.
const AGG = 'rating:agg';
export const isRatingPath = (p) => /^\/api\/rating\/?$/.test(p);

export function summarize(agg, min) {
  const count = Number(agg?.count) || 0;
  const sum = Number(agg?.sum) || 0;
  const open = count >= min;
  return open ? { count, average: Math.round((sum / count) * 10) / 10, public: true } : { count, public: false };
}

export function validRating(body) {
  const r = Number(body?.rating);
  return Number.isInteger(r) && r >= 1 && r <= 5 ? r : null;
}

export async function castVote(kv, uid, rating) {
  const key = `rating:u:${uid}`;
  const prev = Number(await kv.get(key)) || 0;
  const agg = (await kv.get(AGG, 'json')) || { count: 0, sum: 0 };
  const next = { count: agg.count + (prev ? 0 : 1), sum: agg.sum - prev + rating };
  await kv.put(key, String(rating));
  await kv.put(AGG, JSON.stringify(next));
  return next;
}

export const readAggregate = (kv) => kv.get(AGG, 'json');
