vi.mock('../firebase/config', () => ({ auth: { currentUser: null } }));

async function load(url) {
  vi.resetModules();
  vi.stubEnv('REACT_APP_AI_URL', url);
  // process.env is replaced at build time; emulate it for the unit test.
  process.env.REACT_APP_AI_URL = url;
  return import('./enhanceAPI');
}

test('adds /api to a bare Worker address and keeps an explicit path', async () => {
  expect((await load('https://x.workers.dev')).API_BASE_URL).toBe('https://x.workers.dev/api');
  expect((await load('https://x.workers.dev/')).API_BASE_URL).toBe('https://x.workers.dev/api');
  expect((await load('https://x.workers.dev/api')).API_BASE_URL).toBe('https://x.workers.dev/api');
  expect((await load('/api_v2')).API_BASE_URL).toBe('/api_v2');
});
