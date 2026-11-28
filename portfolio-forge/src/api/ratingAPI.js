import { auth } from '../firebase/config';
import { API_BASE_URL } from './enhanceAPI';

const absolute = /^https?:\/\//.test(API_BASE_URL);

// Public summary: { count, public, average? }. Average is only returned once enough real votes exist.
export async function fetchRatingSummary() {
  if (!absolute) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/rating`);
    return res.ok ? await res.json() : null;
  } catch (e) { return null; }
}

// Best-effort: the written feedback is the source of truth, so a failure here is silent.
export async function submitRating(rating) {
  if (!absolute || !auth.currentUser) return null;
  try {
    const token = await auth.currentUser.getIdToken();
    const res = await fetch(`${API_BASE_URL}/rating`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ rating }) });
    return res.ok ? await res.json() : null;
  } catch (e) { return null; }
}
