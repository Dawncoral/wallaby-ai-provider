# Changelog

## 0.1.3 (2026-11-18)

- Correct the README pricing table: K3.1 Pro is $1.80 input / $9.00 output / $0.18 cache hit, and K3 is $2.55 / $12.75 / $0.255 per 1M tokens. Runtime code is unchanged.

## 0.1.2 (2026-11-05)

- Add GitHub Actions Trusted Publishing with OIDC. The workflow installs
  dependencies, checks the provider exports, and publishes on `v*` tags or
  manual dispatch, without long-lived npm tokens. Runtime code and model
  pass-through behavior are unchanged.

## 0.2.0 (2026-12-20)

- Add `checkTokenBudget` under `wallaby-ai-provider/check`. It compares a
  requested output length with the remaining context and the output cap.
  The package root still exports `wallaby` and `createWallaby` unchanged.
- Include a local example for each limit and separate the npm directory and
  README links. Align the lockfile's package version with the manifest.
- `node --test test/check.test.js` passed all 6 tests on Node
  18.20.8, 22.17.0 and 26.15.1. `npm pack --offline --ignore-scripts --json`
  included 7 files. With the archive alone, the README example printed
  `-1 output` then `true 0`. The longer input example printed `-1 context`
  then `true 0`. TypeScript 5.9.3 checked the standalone entry point with
  `--strict --module NodeNext --target ES2022 --noEmit`.

### 2026-12-20 · README links

- Point the sign-up link to registration and the key link to the console.
  The budget check keeps its separate entry. Only the public entry and
  sign-up links carry the README source.
- `node --test test/check.test.js` passed 7/7 on Node 18, 22 and 26.
  `npm pack --offline --ignore-scripts --json` still included 7 files.
  The isolated README example and strict type check passed on all three.
