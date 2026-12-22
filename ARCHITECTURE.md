# Architecture

## Files

- `src/rust-core.ts`: `request()` builds the Compiler Explorer request: the learner file (capped at 20 000 chars), stable rustc (`r1990`) with fixed flags `--edition 2021 -C opt-level=0 -C debug-assertions=on -C overflow-checks=on`, `filters.execute: true` so the program runs, and `allowStoreCodeDebug: false`. With a level check, the learner `fn main()` is renamed to `kb_user_main` on the same line (line numbers stay), and a hidden `main` calls it (it may return `()` or `Result`), then prints the check behind a random nonce (`KBCHECK<nonce>:`). `parseResult()` turns the reply into `{ logs, error, check, checkError }`: the first rustc `error[Exxxx]` pointing at the learner lines becomes `CompileError` with its line, and rustc's own block is shown; an error past the learner lines means the check names something the learner removed (`checkError`); stdout becomes log lines (max 400); `timedOut` / `truncated` become `Timeout` / `Output`; a `panicked at` report becomes `Exception` "panic: <message>" with the learner line.
- `src/runner.ts`: `fetch` POST to Compiler Explorer with `credentials: 'omit'`, `referrerPolicy: 'no-referrer'`, a 40 s abort, replies over 2 MB refused, and at most one run every 1.5 s. Network / HTTP errors become a `Server` error ("not your code's fault"). Nothing runs in the page.
- `src/levels.ts`: the 13 levels. `src/errors.ts`: real rustc error / panic -> friendly text (37 kinds).
- `src/progress.ts`, `src/theme.*`, `public/theme-boot.js`, `src/main.ts`: same as the other Kodeboom courses.

## Why a server

A browser Rust toolchain (rustc in wasm) is huge and slow to load. Compiler Explorer runs a free public API with open CORS and a sandboxed executor (20 s, output cap), with the real rustc, so the borrow-checker messages are exactly the ones learners will see on their own machine.

## Security model

| Layer | What it does |
| --- | --- |
| Execution | Learner code never runs in the page or on our side. It runs in Compiler Explorer's sandbox (20 s, output cap). |
| What is sent | Only the source, fixed flags and stdin. No cookies, no referrer, no IDs, no analytics; `allowStoreCodeDebug: false` asks CE not to keep the code. The UI says under the Run button where the code goes. |
| Page | Output rendered with `textContent` only. Page CSP: `default-src 'none'`, `script-src 'self'`, `connect-src https://godbolt.org` only, no `unsafe-*`, `frame-ancestors 'none'`. |
| Checks | The check line is behind a per-run random nonce, so learner output can't fake a pass. A check that fails to compile is `checkError`, not the learner's crash. |
| Limits | 20k chars (refused before any request), 400 lines shown, 2 MB reply cap, 1 run / 1.5 s, 40 s client timeout. |

`test/headers.test.ts` fails CI if the CSP loosens or gets a second host; `test/errors.test.ts` checks the mapping on real compiler replies, server-down and oversized replies, the nonce, the request shape and the code cap.

## Tests

The tests call the real compiler (the friendly errors must match real messages). CI needs network; the harness retries a `Server` error up to 3 times.

## Pre-release security review

2026-12-22, quick review by the builder (a second-AI audit is still pending), same 12 points as kodeboom-cpp:

| # | Point | Result | Note |
| --- | --- | --- | --- |
| 1 | Secrets | PASS | None in the repo (grep + gitleaks in CI). |
| 2 | Headers/CSP | PASS | Same strict `_headers` as the C++ course, pinned by `headers.test.ts`; only outside host is godbolt.org. |
| 3 | CORS | PASS | No credentials, no referrer. |
| 4 | Rate limits | Accepted | 1.5 s client gap, Run disabled while busy; CE enforces its own limits. |
| 5 | Upload limits | PASS | 20k chars of code, refused before any request. |
| 6 | Deps | PASS | Frozen lockfile, `bun audit`, SHA-pinned actions. |
| 7 | Debug off | PASS | No sourcemaps; `allowStoreCodeDebug: false`. |
| 8 | Private files | PASS | Static build only. |
| 9 | Sandbox / input | PASS | Checks are constants; learner code only runs in CE's sandbox. |
| 10 | XSS | PASS | `textContent` only. |
| 11 | Storage/privacy | PASS | Only the code goes out; disclosed in the UI. |
| 12 | CI security | PASS | `persist-credentials: false`, read-only token, no secrets. |
