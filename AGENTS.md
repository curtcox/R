# R Online

Static GitHub Pages R editor at https://curtcox.github.io/R/. No build step or
server-side execution. Commit Fragment Kit pin changes directly on `main`; use the shared gated deploy workflow.
The plan is todo/master_plan.md; update its implementation record when decisions change.
The work list is TASKS.md (see "Work tracking").

## Contracts

- Pin webR and npm webr to 0.6.0 (R 4.6.0). Use the S1 adapter in src/r-worker.js
  with the unmodified pinned webr-worker.js. R runs only inside the immutable
  HashBin SDK v0.3.0 createSandbox opaque-origin iframe/worker. Never execute R on
  the editor thread or create a page-origin worker. Keep all loader capabilities
  in closures; R's eval_js can inspect global lexical bindings. Remove inherited
  storage/script/worker APIs and Module.webr.channel.WorkerProxy before programs.
- The user explicitly approved adding CSP unsafe-eval on 2026-10-28 because webR's
  dynamic linker requires it. Keep the bootstrap hash, blob worker policy and
  wasm policy. This approval does not relax opaque-origin isolation or output CSP.
- Text uses text nodes. HTML/Markdown/help use empty-sandbox scriptless iframes
  with default-src none. User SVG is an inert image. Only our QR and image wrapper
  create inline SVG. Do not inject arbitrary user SVG/HTML into the editor DOM.
- Auto-run debounce is 750 ms; its 5-second limit starts after package loading.
  Manual runs have only a 60-second reminder and always offer Stop. Terminate
  busy superseded workers and ignore stale worker events. Low-memory/mobile
  devices restart lazily; desktop keeps a startup-ready spare.
- R helpers live in src/r/runtime.R and src/r/t256.R. Reset globals, options,
  random seed, cwd, devices and attached packages each run. Program input starts
  over each run; unqualified readers consume/echo it. Installed packages persist
  until worker replacement. scan nmax/nlines preserve unread input for subsequent readers.
- Share source + stdin + autorun together. Storage keys use ronline:. Incoming
  links load independently of stored work; preserve drafts for explicit recovery. Envelope type is r,
  with r:{stdin,autorun}; document limit is 5 MiB. The public inspection surface is
  ROnline. Save uses SDK publish synchronously from a click, never OAuth tokens.
- R Online is registered as app_d38327d1-7d1a-40c0-925c-8b3deea6e51e with return URL
  exactly https://r.hashbin.page/. The recovery origin is not registered.
  No paid documents have been published. Gallery saved documents use inline CIDs.
  Larger paid saves require showing the exact price and user approval first.
- The HashBin SDK/cache files are immutable byte-for-byte v0.3.0 copies from
  Python Online 52ffb06. Sharing tests pin their release SRI. Keep all licenses.
- The service worker uses ronline- caches and project scope. Verify SHA-256 before
  storing/serving cached bytes and on initial runtime fetches. Runtime hashes come
  from pinned npm files. Optional gallery packages use scripts/package-hashes.json.
  Unversioned arbitrary packages remain network-only. A rebuilt pinned package
  must fail CI verification with the package-update message; online execution can
  use it without caching mismatched bytes. Never cache unrelated origin assets.
- Synchronous VFS reads cannot await the SDK proxy. Startup preloads ~23 MB; the
  remaining base-R filesystem is prefetched through the proxy before execution.
  The complete base runtime is roughly 45 MB. Do not quietly drop offline support.
- webR's PostMessage R bridge cannot await crypto.subtle. Dynamic 256t calls use
  vendored MIT synchronous SHA-512; test against Node/WebCrypto vectors. Parameters
  are validated R syntax trees and never evaluated as arbitrary R expressions.
- Mobile <=760 px width or <=500 px height has Output/Code/Input tabs, More controls,
  >=40 px buttons and >=16 px input text. Preserve accessibility labels and focus.

## Validation and publishing

1. Edit examples in examples/*.R and src/examples.js together.
2. npm run gallery executes real pinned webR, writes previews/fingerprints, and
   pins gallery packages. npm run packages -- --verify downloads/checks exact
   pinned files without changing the package manifest. .webr-cache is ignored.
3. npm run docs regenerates docs/*.html after Markdown changes.
4. npm run offline regenerates all shipped hashes after asset changes.
5. npm test, npm run check, and relevant npm run test:browser checks. BROWSER selects
   chromium/firefox/webkit; FULL_GALLERY=1 executes every gallery URL. Browser CI
   runs all three independently from deployment. Do not claim Firefox passed when
   its local build fails before opening a page; verify the Linux CI result.
6. npm run sizes (also in npm run check and the .githooks pre-push hook) enforces
   per-type size limits. scripts/file-size-baseline.json is a ratchet: entries may
   only shrink (npm run sizes -- --update). Use --accept with a note only for a
   file that genuinely must be large, such as immutable vendored wasm.
7. The reusable Pages workflow uploads the root with no build step after the shared unit/contracts and actual-engine suites pass. Do not commit node_modules or caches.
   Check workflow/live page before claiming deployment. HashBin registration is
   a user setup step. Do not invent a client ID or spend the user's HashBin balance.

## URL identity and draft recovery

Explicit program, source, example and CID URLs always load their document, independent of browser drafts. Never gate URL loading on a replacement confirmation. The bare homepage opens the default document. Preserve local drafts separately with LocalDrafts and offer Resume saved work. Opening or running a URL must not overwrite saved work; edits retain the previous draft for recovery. Keep stale-load guards and execution isolation.

## Fragment Kit

Shared contracts: `vendor/fragment-kit-v0.12.1/docs/contracts.md`. The JSON app config
is `fragment-kit.config.json`; keep its registered public HashBin ID in index.html. The kit
uses SDK v0.4.0 only for Publish. Keep the independent byte-pinned v0.3.0 execution
SDK and cache verifier for webR isolation and first-fetch integrity. Do not alter
any vendored bytes. Preserve `ronline:work`, `ronline-` caches, and spike caches.
Optional packages use `ronline-packages-v1` and are excluded from app-readiness.
`src/offline-extras.js` owns package fetching/messages and synthetic manifest
responses. The shared worker owns verified atomic app install and repair.
Keep the legacy URL writer until all consumers have shipped v1 readers. Schema
validation, t256, execution isolation and output sanitization stay app-owned.
Use `npm run gallery:r -- --cached` to execute webR and update original SVGs;
then serve the app and run `npm run gallery` for shared fingerprinted PNG covers.
`node scripts/render-gallery.mjs --check` is browser-free. Regenerate offline
hashes after shipped-file changes. Shared contracts use `testing-contract.config.mjs`.

## AI adoption

Keep AI optional through the separate pinned 0.4.3 entry point. Exact canonical
R uses the separately registered R-only `/v0.4.3/` AI host; recovery and exact
loopback development use direct mode; unknown origins use paste only. Budgets
start at zero. No link load may call a provider or download model weights.
Keys never enter editor storage, drafts, documents, links, logs or reports.
AI may propose source and stdin only. Acceptance/undo must stop execution,
preserve the autorun preference and write a run-disabled URL; explicit Run is
required before accepted code executes. Navigation cancels proposals.
Evaluation runs in fresh disposable opaque R sandboxes with bounded output,
a setup deadline and the existing five-second execution limit. Keep browser
model caches separate from app/offline readiness. Run `npm run test:ai` along
with shared contracts and all actual-engine checks. Paid live checks are manual,
never CI. Record actual source, deployment and browser evidence in
`todo/ai_acceptance.json`; keep unrun native Safari/GPU/provider checks explicit.

## Work tracking

Work is tracked in [TASKS.md](TASKS.md), a
[Tasklines](https://github.com/curtcox/todo/blob/v0.2.0/docs/formats/tasklines.md) list:
the record of what is done, in progress and left.
todospace.org holds its unfinished tasks too, in the queue `r` of the
owner's organization, and gives them out; a sync copies changes each way.
Plans in `todo/` hold the design; their tasks link to them.
Run the command line as `npx tasklines` (below as `tl`).
Use it instead of editing the list by hand when it can make the change: its edits are read back and refused if anything else would change.

The owner's machine has todospace's command line signed in as `../todospace-instance/ts` (below as
`ts`; `ts help OPERATION` shows its flags).

1. See that nobody here holds a task: `ts leases`. Sessions on one machine share a sign-in, and it
   holds one task at a time. Then take one, offering only what an agent can do:
   `ts ask --queues r --input '{"status":{"capabilities":["js","tests","docs"]}}'`.
   `tl show REF` explains a task, and `tl next --who claude` (a hook prints it) lists what there is.
   Don't claim it with `tl start`: the sync marks it in progress.
2. Send `ts heartbeat` at least every 20 minutes while you work. Give back what has to wait, or
   needs the owner, with `ts release --reason "…"`, and don't ask again in that session: it may be
   given to you again.
3. Add a note for the next session only when there is something it needs:
   `tl note REF "…"`, one line.
4. Finish with evidence: commit the work, naming the task's `^id` in the message, then
   `ts report_done` with that commit and a short note. The note goes into TASKS.md, which is public.
5. Sync before you push: `ts sync "$PWD/TASKS.md" --queue r`. Look at the diff, and commit TASKS.md with
   `TASKS.md.sync.json`. It exits with 1 while it lists tasks it can't send; that is no failure.
   When both sides changed something, ask the owner rather than choose with `--prefer`.
6. New work found along the way: `tl add "Title" [fields]`, with `after:` or `needs:` if it
   waits on something; the sync sends it. Don't start it unless asked.

Without that sign-in, when todospace.org can't be reached, or for a task the sync lists as not
reported, work from the list alone: `tl start REF --who claude`, committed on its own, then
`tl done REF --note "…"` in the commit with the work, or `tl release REF --who claude --note "…"`.
Say that it is still to be synced.

- When the owner answers a decision task in a session, tick it and quote the answer. "Not now"
  is an answer too: `tl defer REF --until DATE`, or `--after NAME` for what it waits for.
- `[/]` means someone is working on it now. When work stops, release it and say what is left.
- Put notes in single quotes, or the shell replaces `$` and backquotes.
- Never finish a task assigned to someone else, or tagged `#external`, in either place; add a note
  instead. Tasks needing secrets, dashboards, payment or legal decisions are
  `who:curt`: prepare what can be prepared in code, then say what is left.
- Never use `--force` to get past a refusal without saying why in a note.
- Steps within one session stay in the session's own todo list, not here.
- Never put secrets in the list. Name what is needed: `needs:"npm token"`.
- CI runs `tl check --strict`, so the list must stay free of warnings.

## Ecosystem principles

This repository is part of the 256t ecosystem and follows
[PRINCIPLES.md](https://github.com/curtcox/Tools-for-pages-with-state-in-URL-fragments/blob/main/PRINCIPLES.md).
Where these instructions and the principles disagree, the principles win unless a deviation below
says otherwise. Do not add an undeclared deviation: if a task needs one, ask the owner, and record
it here once approved (PRINCIPLES.md §13).

### Deviations

From the first audit against the default branch on 2026-12-09. Each entry is backed by evidence in
this repository; rules not yet checked are listed separately. Remove an entry when it is fixed.

- **§5.1, §5.2** `legacyWriter` writes new links with the document in the query (`?compressed=` or
  `?doc=`) instead of the `#v1.` fragment. Plan: remove `legacyWriter`, since the fleet's 0.8.1
  readers accept `#v1.` (docs/contracts.md "legacyWriter"). Task: `^legacy-writer`.
- **§6.4, §12.1.1** `src/t256-bridge.js` hard-codes `['https://256t.us/','https://256t.org/']` with a
  silent fallback (bytes are verified). `setServers` exists, but nothing calls it from config. The
  file is also a private CID implementation, justified by webR's synchronous bridge. Plan: feed the
  providers from config, and keep the private copy as a declared deviation. Task: `^t256-providers`.
- **§12.1.1** Execution uses a private pinned `vendor/hashbin-sdk-v0.3.0.mjs`, not the kit's vendored
  v0.4.0 sandbox. Plan: move to the kit's copy, or record why not. Task: `^sdk-sandbox`.

Not yet audited: §5.5 (the t256 bridge reads the whole response before checking its length), §6.2,
§10.1 (webR/CRAN destinations), §11. Task: `^audit-rest`.
