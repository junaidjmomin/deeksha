# Dependency Security

Snapshot: 2026-12-28. **Not security-clean:** two critical backend package
findings remain. Do not expose this prototype's backend to untrusted users.

## Audit Results

Each scope was audited separately with `npm audit --json`.

| Scope | Before | After | Remaining critical / high / moderate / low |
| --- | ---: | ---: | --- |
| Root | 42 | 8 | 0 / 2 / 6 / 0 |
| Frontend | 31 | 3 | 0 / 3 / 0 / 0 |
| Backend | 34 | 6 | 2 / 0 / 4 / 0 |

Counts are affected packages, including propagated findings, not unique
advisories. They are a snapshot and can change as advisories are published.

Updates used `npm audit fix --ignore-scripts --no-fund`, without force or new
overrides, plus the patch update of concurrently 9.2.1 to 9.2.5.
No application-source or lint-rule changes were needed.

## Remaining Upgrade Boundaries

| Scope | Remaining affected packages | Required review |
| --- | --- | --- |
| Root: high | electron 35.7.5, extract-zip 2.0.1 | Audit proposes Electron 45.8.2, outside the current major; desktop compatibility and packaging need validation. |
| Root: moderate | semver 7.7.4, app-builder-lib 26.18.0, dmg-builder 26.18.0, electron-builder 26.18.0, electron-builder-squirrel-windows 26.18.0, electron-updater 6.8.12 | Parent packages pin semver below the advisory's safe range. Review compatible upstream releases instead of forcing a transitive replacement. |
| Frontend: high | blockly 12.5.1, nested jsdom 26.1.0, parse5 7.3.0 | Audit proposes Blockly 13.5.1; validate block serialization and editor behavior before a major upgrade. |
| Backend: critical | simple-git 3.36.0, @simple-git/argv-parser 1.1.1 | Audit proposes simple-git 4.3.0. Review API and command-execution behavior before migration. |
| Backend: moderate | archiver 7.0.1, archiver-utils 5.0.2, glob 10.5.0, zip-stream 6.0.1 | Audit proposes Archiver 8; review archive generation compatibility. |

The two critical direct advisories are
[GHSA-v5rq-49vh-5v5c](https://github.com/advisories/GHSA-v5rq-49vh-5v5c) and
[GHSA-x6jw-m9v5-85vh](https://github.com/advisories/GHSA-x6jw-m9v5-85vh).
Use the commands below for the full current advisory list.

## Verification And Runtime

After the dependency refresh, 357 targeted tests passed: 6 mocked Electron,
185 frontend and 166 backend tests. Frontend production build, backend bundle,
Electron TypeScript build and both lints also passed. Tests used one worker
and no file parallelism; no provider calls, deployment or real credentials.

Existing open-ended overrides allowed transitive major updates, including
minimatch 11 and tar 8. Locked tar/rebuild packages require Node 22+, so CI now
uses Node 22 consistently with local setup documentation. Desktop launch,
native installation and packaging remain unverified.

```sh
npm audit
npm --prefix frontend audit
npm --prefix backend audit
```

CI audits all three scopes even if one fails. Its existing non-blocking audit
policy is unchanged; passing functional CI is not a security-clearance claim.
