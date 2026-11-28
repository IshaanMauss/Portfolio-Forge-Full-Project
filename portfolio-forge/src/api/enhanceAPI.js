import { auth } from '../firebase/config';

// Set REACT_APP_AI_URL to your Worker, e.g. https://portfolio-forge.<you>.workers.dev/api
// A bare Worker address (no path) is accepted: /api is added, so a missing suffix cannot break AI enhance.
function normalizeBase(raw) {
  const value = (raw || '/api_v2').trim().replace(/\/+$/, '');
  try {
    const u = new URL(value);
    return u.pathname === '/' || u.pathname === '' ? `${u.origin}/api` : `${u.origin}${u.pathname}`;
  } catch (e) {
    return value; // a relative path such as /api_v2
  }
}
export const API_BASE_URL = normalizeBase(process.env.REACT_APP_AI_URL);

// Calls the AI backend. The user's Firebase ID token is sent so the server can
// verify who is asking and enforce per-user daily limits.
export async function getEnhancedText(type, payload) {
  let endpoint = '';
  let body = {};

  switch (type) {
    case 'bio':
      endpoint = '/enhance-bio';
      body = { bio: payload.bio };
      break;
    case 'project':
      endpoint = '/enhance-project';
      body = { project_info: `${payload.title} - ${payload.keywords}` };
      break;
    default:
      return { error: 'Invalid AI request type' };
  }

  try {
    const user = auth.currentUser;
    if (!user) return { error: 'Please sign in to use AI enhancement.' };
    const token = await user.getIdToken();

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const friendly = response.status === 401 ? 'Please sign in again and retry.'
        : response.status >= 500 ? 'The AI service is busy or unavailable right now. Please try again in a minute.'
          : `Request failed (${response.status}).`;
      return { error: data.error || friendly };
    }
    return data;
  } catch (error) {
    console.error(`AI request failed for type "${type}":`, error);
    return { error: 'Failed to reach the AI server.' };
  }
}
