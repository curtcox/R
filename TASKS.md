# R Online: work

The work list for this repository, in [Tasklines](https://github.com/curtcox/todo/blob/v0.2.0/docs/formats/tasklines.md):
the only record of what is done and what is left. [todo/master_plan.md](todo/master_plan.md) holds the
design and the implementation record; [todo/ai_acceptance.json](todo/ai_acceptance.json) the AI
acceptance evidence. Agents: see "Work tracking" in [AGENTS.md](AGENTS.md).

Published at https://curtcox.github.io/R/.

- @curt Owner can:decide,review,release,secrets,ops,legal
- @claude Coding agent can:js,css,html,r,tests,docs
- @hashbin HashBin, where apps are registered
- @fragmentkit Fragment Kit, in ../Tools-for-pages-with-state-in-URL-fragments

## Phases

From the master plan's "Phases". Each ended with tests passing, a push to `main` and a check of the
deploy. Phases 1–9 are recorded in its "Implementation record — 2026-10-28".

- [x] Spike: webR 0.6.0 inside `createSandbox()` in three browsers, offline reload, Cairo `svg()`, startup `vfs` (decided S1) ^spike done:2026-10-28
- [x] Skeleton and deploy: `deploy.yml`, static UI, Ace with `mode-r`, icons, licenses, `package.json` ^skeleton done:2026-10-28
- [x] Engine: run, output, errors, auto-run, Stop, timeouts, package auto-install, Program input ^engine done:2026-10-28
- [x] Graphics and rich output: plot capture, display helpers, help pages, downloads ^graphics done:2026-10-28
- [x] Sharing, QR and HashBin, with empty client ID handling ^sharing done:2026-10-28
- [x] Mobile: tabs, More panel, touch sizes, pan/zoom ^mobile done:2026-10-28
- [x] Gallery and docs ^gallery done:2026-10-28
- [x] 256t: `t256.R`, docs, fixtures and samples, using inline CIDs instead of paid saves ^t256 done:2026-10-28
- [x] Offline/PWA: service worker, verified offline assets and optional packages ^offline done:2026-10-28
- [x] CI and hardening: three-browser matrix, full gallery run, accessibility pass, CSP and sandbox review ^ci-hardening done:2026-10-28
- [ ] HashBin client ID: meta tag, `npm run offline`, live save test ^hashbin-client-id
  The meta tag is empty on purpose: loading and compressed sharing work without it, and Save explains why.
  - [x] Register R Online on HashBin with return URL `https://curtcox.github.io/R/`, and give the public client ID ^register-hashbin needs:ops who:curt #external done:2026-12-31
    Owner 2026-12-31 (asked in session): tick it. HashBin /api/publish/app confirms app_d38327d1-7d1a-40c0-925c-8b3deea6e51e for https://r.hashbin.page/, the canonical address; github.io is not registered.

## Ecosystem principles

One task per declared deviation's plan (AGENTS.md, "Deviations"). When a task is done, remove
its deviation from AGENTS.md in the same commit.

- [x] Remove `legacyWriter`, so new links carry the document in the `#v1.` fragment ^legacy-writer done:2027-01-01
  §5.1, §5.2. It writes `?compressed=` or `?doc=` today; the fleet's 0.8.1 readers accept `#v1.` (docs/contracts.md "legacyWriter").
  Done: Done 2026-12-31: new links carry the document in the `#v1.` fragment; `?compressed=`, `?doc=` and plain-fragment links still load, with tests. The AGENTS.md deviation is removed.
- [x] Feed `src/t256-bridge.js`'s providers from config through `setServers`, and keep the private CID copy as a declared deviation ^t256-providers done:2027-01-01
  §6.4, §12.1.1. It hard-codes `https://256t.us/` and `https://256t.org/` with a silent fallback.
  Done: Done 2026-12-31: the engine reads hashbin.contentBase, then contentFallbacks, from fragment-kit.config.json through setServers; with none set it refuses rather than using a built-in address. The private CID copy stays as a declared deviation in AGENTS.md. Tests: tests/t256.test.js and the browser suite.
- [ ] Run R in the kit's vendored sandbox instead of the private `vendor/hashbin-sdk-v0.3.0.mjs`, or record why not ^sdk-sandbox
  §12.1.1.
- [ ] Audit §5.5 (the t256 bridge reads the whole response before checking its length), §6.2, §10.1 (webR/CRAN destinations) and §11 ^audit-rest

## Diagnostics

- [x] Fragment Kit releases "Report a problem" (its ^diag-kit) ^diag-ready who:fragmentkit #external done:2026-12-27
  Fragment Kit v0.12.0 is released (2026-12-23) with it
  Finished in Tools-for-pages-with-state-in-URL-fragments as ^diag-kit on 2026-12-23 (tasklines audit --fix)
- [x] "Report a problem": send a diagnostic log through SubEtha ^diagnostics needs:tests who:claude after:diag-ready done:2026-12-23
  Owner decisions 2026-12-22. An app sends a log only when the person agrees: they press "Report a problem", or accept the offer made after an error. They see exactly what will be sent first. Tokens, keys and message contents are always removed. Reports are encrypted on the sender's device; only the topic's owner, and agents the owner gives a read-only key, can read them. Everyone can report, signed in or not. An unpaid user can send 5 reports an hour and 20 a day from one device; a report sent in parts counts once.
  Take it from the pinned Fragment Kit release, set this app's topic in its configuration (none in a fork until its owner sets one), and record this app's own steps and errors. Leave out the program and data unless the person adds them. Test that reporting works signed out, that planted secrets are removed, and that nothing is sent without agreement. Disclose it where the app says what it sends.
  Claimed with --force: ^diag-ready is external and stays open here, but Fragment Kit v0.12.0 is released
  The kit's Report a problem button, off until feedback.problemReports names a topic. Fragment Kit v0.12.0; unit, contract and browser suites pass in Chromium. The kit's two wllama files are byte-identical to the accepted v0.8.1 copies and are accepted under the vendored-wasm rule.
  Now on Fragment Kit v0.12.1: an error's message is left out of a report when the open document cannot be read.
