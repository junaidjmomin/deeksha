# Verification

Checks used Windows, Node.js 26.13.1 and npm 11.2.0; dependency repair used the
bundled npm 11.20.0 after an npm CLI error. The documented baseline and current
CI runtime are Node 22.12+. No hosted AI, deployment or device flashing was used.

## Recorded Results

| Check | Verified result |
| --- | --- |
| Frontend production build | Passed, including TypeScript; all 39 original diagnostics corrected without suppressions |
| Focused frontend suite | 503 tests across 17 files passed in one clean, sequential run |
| Full frontend CI suite | 1,475 tests across 98 files passed |
| Full backend CI suite | 2,864 tests across 151 files passed |
| Frontend and backend lint | Passed; frontend has four existing unused-disable warnings |
| After dependency refresh | 357 targeted tests, frontend build, backend bundle, Electron TypeScript build and both lints passed |
| UI screenshots | Actual example picker and eight-block workspace, with an offline backend |
| Repository hygiene | Tracked local/runtime paths and common credential signatures checked |

The full-suite results are from [CI run 52351447501](https://github.com/junaidjmomin/deeksha/actions/runs/52351447501),
at code baseline `16fed8d`. The [portfolio workflow](https://github.com/junaidjmomin/deeksha/actions/runs/52351447952)
also passed its hygiene, production-build and focused-test checks.
Dependency-refresh checks are recorded in [Dependency Security](dependency-security.md);
they do not imply that the remaining audit findings are resolved.

The first focused run had 25 browser-storage setup failures under Node 26.
Disabling Node's experimental host storage preserved jsdom's browser storage;
the complete 503-test selection then passed in one run (45.95 seconds).
No storage assertions, lint rules or typechecking gates were removed.

## Reproduce

Run sequentially on Node 22, from the repository root:

```sh
npm ci --prefix frontend --ignore-scripts
npm ci --prefix backend --ignore-scripts
npm run build --prefix frontend
npm run lint --prefix frontend
npm run lint --prefix backend
npm run test --prefix frontend -- --maxWorkers=1 --no-file-parallelism
npm run test --prefix backend -- --maxWorkers=1 --no-file-parallelism
```

The CI workflow contains the exact 17-file focused selection. On Node 26, use
`NODE_OPTIONS=--max-old-space-size=768 --no-experimental-webstorage` for tests.
Dependency installation and native/Electron packaging have separate requirements;
see [setup](getting-started.md).

## Limits

Native desktop launch/installers, provider-backed planning and agents, runtime
speech, hardware connectivity/firmware, Cloud Run and external portals were not
validated. Tests and screenshots are not evidence of successful generated-project
deployment. Authentication, sandboxing, consent and child safety remain prototype
concerns. Known dependency findings remain documented; this is not a production
or comprehensive application-security certification.
