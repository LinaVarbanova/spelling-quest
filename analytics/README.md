# Spelling Quest play statistics

The game is fully playable without this feature. Collection is off in the default build. GitHub Pages serves the game only. No dashboard, database or credentials belong in the site or in the repository.

## What the numbers mean

- A daily active browser is a browser that submits at least one spelling answer while sharing is on. The browser compares the UTC date with the last date it counted in local storage. It sends a first, returning or already-counted flag. It never sends that date. Return share divides returning browser-days by all counted browser-days. It is not a cohort retention rate.
- Sharing requires an explicit selection in Settings on each page load. Turning it off clears the last date. Reloading stops reports but keeps the date to avoid double counting. The local date remains until replaced, cleared or removed by the browser. Shared devices, concurrent tabs, clearing storage, a failed first delivery or switching browsers can change totals. If local storage is unavailable, the daily browser count is skipped. Offline events are discarded without retries.
- Starts count opening a round. Finished rounds count wins or losses after final feedback or timer expiry. Daily challenges, single-word practice and review share the Other practice category. The report compares starts and outcomes by period. It cannot link starts to individual outcomes or measure exact abandonment.
- Accuracy counts all scored submissions including repeats. Mode is counted separately. No word, word ID, submitted letters, speech, player identifier, session identifier, duration or saved progress is included.
- Token totals count actual wallet increases and saved in-game purchases. One award is smaller than the 60 XP token threshold. Purchases send only an item code from the catalog. Earlier balances can make spending exceed earnings. Keep items.json synchronized with the game through the catalog test.
- The collector adds independent counters to SQLite by UTC receipt date. It does not keep request bodies, raw events, headers, IP addresses or precise times. Network infrastructure still handles IP addresses. These are aggregate measurements, with no guarantee of anonymity at the network layer. Keep small groups private.

## Local verification

Use a maintained Node release with built-in node:sqlite, such as Node 24. From the project root run the following in separate terminals for a loopback-only test. The test database exists in memory and disappears on shutdown.

```sh
node analytics/server.mjs --test-only
VITE_COUNTER_URL=http://127.0.0.1:4399/count node_modules/.bin/vite --host 127.0.0.1 --port 4398 --strictPort
```

Open the game on 127.0.0.1 port 4398, select Settings and opt in. In the network panel check that only predefined arrays go to /count, with no referrer or credentials. Disable sharing and verify that further play sends nothing. Run the tests and generate an offline sample with the following commands.

```sh
npm test
npm run test:analytics
node analytics/report.mjs --demo
```

The sample writes ../Analytics-demo.html using simulated counts only. No database is opened.

## Operating the private report

Before enabling live collection, review the actual hosting, notices and consent process for a children’s game. The switch is a preference, not verified guardian permission. Choose an approved private server with persistent storage. Do not expose the development laptop to the internet.

Run node analytics/server.mjs on that server as a restricted account. It listens only on 127.0.0.1 port 4399. Place an HTTPS reverse proxy in front of only /count with POST and OPTIONS, no redirects, no request logging or body capture, a 128-byte body limit and abuse controls. Preserve Origin and Content-Length. Review provider logs and backups separately. The application allows https://linavarbanova.github.io as a browser origin, which includes other projects on that host. Origin filtering is not user authentication. Public counts can be fabricated. The built-in 3,000 POSTs per minute safety limit is global.

Set the repository variable SPELLING_COUNTER_URL to the approved HTTPS URL ending in /count and rebuild through the Pages workflow. The URL is public and must never contain a secret. Leaving it unset disables the feature. To stop collection immediately, block /count at the proxy, then unset the variable and redeploy. Cached clients can retain an earlier build.

Run node analytics/report.mjs under the same restricted account to generate a snapshot. Retrieve ~/.spelling-quest-counters/report.html privately and open it offline. Generate again to refresh. There is no HTTP read route. Daily totals in daily.sqlite are pruned on startup, hourly and when opening the database for reporting, retaining today and the previous 89 UTC dates. Delete obsolete snapshots and backups separately. A stopped service cannot prune itself.
