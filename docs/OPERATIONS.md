# Operations: what is happening, and where to look

Everything is on free tiers, so check usage regularly. Nothing here needs a server you manage.

## Is the site up?

1. Open https://portfolio-forge-4e0a9.web.app. Firebase Hosting is Google's CDN, so an outage is rare.
2. Worker health: `https://portfolio-forge.ishaan-forge.workers.dev/api/health` returns `{"ok":true,...}`.
3. Free alerts: add both addresses to **UptimeRobot** (free). It emails you if either stops answering.
   Create two HTTP monitors, 5-minute interval, keyword `ok` for the health URL.

## Where to see traffic, users and spikes

| Question | Where |
| --- | --- |
| How many people sign up, and when? | Firebase console, Authentication, Users |
| Page visits, spikes, bandwidth | Firebase console, Hosting, Usage |
| Database reads, writes, storage size | Firebase console, Firestore, Usage tab |
| Are rules rejecting things? | Firebase console, Firestore, Rules, Monitor |
| Picture storage and downloads | Firebase console, Storage, Usage |
| AI and rating requests, errors, latency | Cloudflare dashboard, Workers & Pages, `portfolio-forge`, Metrics and Observability |
| Live Worker logs | In `portfolio-forge-worker`: `npx wrangler tail` |
| Daily AI usage counters | Cloudflare dashboard, KV, `LIMITS` |
| Feedback people sent | Firebase console, Firestore, `feedback` collection |
| Code, builds, tests | GitHub, Actions tab (CI runs frontend, Worker and rules tests) |

## Free-tier limits to watch

- Firestore (Spark): 50,000 reads, 20,000 writes and 20,000 deletes per day, 1 GiB stored.
- Hosting: 10 GB stored, about 360 MB per day transfer.
- Storage: 5 GB stored, 1 GB per day download.
- Workers AI: a daily free allowance; this app also caps itself at 10 requests per user and 100 total per day (`wrangler.toml`).
- Workers: 100,000 requests per day.

When a free quota runs out, that Firebase service pauses until the next day. It does not charge you, because Spark has no billing.
Set Firebase budget alerts only if you later move to Blaze.

## If something breaks

| Symptom | First check |
| --- | --- |
| Whole site blank | Browser console, red errors. Then Hosting, Releases, roll back to the previous release |
| AI buttons missing | `REACT_APP_AI_URL` was empty at build time. Fix `.env.local`, rebuild, redeploy |
| AI fails with an error | `npx wrangler tail`, then click the button and read the log |
| "Refused to load" in console | The Content-Security-Policy in `firebase.json` is missing a source |
| Cannot save or publish | Console for permission errors, then Firestore Rules Monitor |
| Sudden read spike | Hosting and Firestore usage graphs; check for a script hitting public pages |

## Deploying

```bash
git pull
cd portfolio-forge && npm ci && npm test && npm run build && cd ..
firebase deploy --only hosting,firestore:rules,storage      # site and rules
cd portfolio-forge-worker && npm test && npx wrangler deploy  # Worker
```

Roll back the site from Firebase console, Hosting, Release history. Roll back the Worker from the Cloudflare dashboard, Deployments.

## Backups

Firestore on Spark has no automatic backups. Users can export their own data from the Account page.
For yours, export occasionally with `gcloud firestore export` (needs a Blaze plan) or copy key documents by hand.
