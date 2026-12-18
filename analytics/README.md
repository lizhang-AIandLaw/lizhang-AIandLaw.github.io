# Private page views

GitHub Pages serves the website. A separate Cloudflare Worker accepts empty POSTs at three fixed page routes. The Worker stores aggregate counters and a bounded recent list in D1. Its dashboard requires an owner key, sets a seven-day Secure HttpOnly session cookie, and refreshes once a minute. No read endpoint is accessible without the key.

## Data and limitations

- Every visible route visit counts once. Reloads and later visits count again. The client skips DNT and GPC browsers and sends no cookies, referrer, URL parameters, or persistent identifier.
- To exclude your own visits, open `/visits.html` on the live site and select 排除此浏览器 in each browser profile. This untracked page toggles the local flag `exclude-page-views`. The site checks it before each submission. Select 恢复默认统计 to undo. Clearing site data or changing origins resets the preference. Existing counts cannot be attributed to an individual.
- Cloudflare processes the request, including its network address. Only the network country code, server time, page code and estimated class are written to D1. The database retains at most 100 recent views and a daily cleanup removes records older than seven days. The dashboard shows up to 20 recent entries. Aggregates by hour and by country/page/class remain.
- Class labels use browser automation signals and declared user agents. They do not prove identity. Software can imitate browsers or spoof the allowed Origin. Ad blockers and non-scripted crawls can go uncounted.
- The static site continues to work if the Worker or database is unavailable. Removing the repository variable and rebuilding pauses collection. Keep the account on the free plan. Monitor quotas under Workers and D1.

## Maintenance

1. Use Wrangler with Workers Scripts and D1 permissions. Reuse the existing database. For a fresh checkout, copy `wrangler.example.jsonc` to the ignored `wrangler.jsonc` and supply the database ID from `wrangler d1 list`.
2. Run `wrangler d1 execute homepage-visits --remote --file schema.sql` from this directory for initial setup. Tables are created if absent.
3. For initial setup or key rotation generate 32 random bytes encoded as 64 lowercase hex characters. Keep the key private. Set Worker secret `ADMIN_HASH` to the SHA-256 hex digest of that 64-character string. Replace any saved private launcher when rotating. Rotation invalidates existing sessions.
4. Run `wrangler deploy` from here for changes to the Worker. Keep login files and secrets outside this repository. The database ID and credentials never go into the Pages build.
5. Set the GitHub Actions variable `VISITS_ORIGIN` to the HTTPS Worker origin without a trailing slash. Confirm unauthenticated access returns 401, sign in, verify a page view, then check logout.

Use the live data only for directional trends. Simulated events belong in local tests.
