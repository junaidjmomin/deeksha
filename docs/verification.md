# Verification

## Scope

Local checks used Windows, Node.js `26.13.1`, npm `11.2.0`, and the checked-in lockfiles. The documented Node 22.12+ baseline was not exercised locally. No provider credentials were used, no AI project was generated, and no cloud deployment, hardware flash, transaction, or message was sent. The frontend production build used a 768 MB Node heap; build and test commands ran sequentially. No full test suite was run.

## Recorded Results

| Check | Result |
| --- | --- |
| Root, backend, frontend `npm ci --ignore-scripts --no-audit --no-fund` | Passed, exit 0; lockfiles unchanged. Electron download and root process-killing hooks skipped. Dependency deprecation warnings remain. |
| Initial `npm run build --prefix frontend` | Failed, exit 2: 39 TypeScript diagnostics; Vite bundling did not run. These diagnostics were subsequently corrected. |
| Intermediate frontend build | Rejected five newly introduced example-workspace assertions; replaced with checked fixture parsing before the successful build. |
| Corrected frontend production build, `NODE_OPTIONS=--max-old-space-size=768` | Passed, exit 0: no TypeScript diagnostics; Vite transformed 326 modules and bundled in 17.90 seconds. Large-chunk and Node `module.register()` deprecation warnings remain. |
| Focused frontend tests: 17 files, one worker | Initial run: exit 1, 16 files / 478 tests passed; all 25 BottomBar tests failed in setup because Node 26's experimental global `localStorage` shadowed jsdom storage. BottomBar-only retry: exit 0, 1 file / 25 tests passed with `--no-experimental-webstorage`. Total: 17 files / 503 tests passed across the initial run and retry, not a single clean run. Durations: 68.19 seconds and 34.79 seconds. |
| `npm run lint --prefix frontend` | Passed before the frontend corrections: 0 errors, 4 unused eslint-disable warnings in unchanged `src/App.tsx`. Not rerun afterward. |
| Backend DAG + specification-validator tests | **Passed, exit 0**: 2 files, 175 tests (25 DAG, 150 schema tests), one worker, no file parallelism. |
| Headless Chrome frontend smoke capture | Two real PNGs: first-launch example picker and eight-block workspace. Title `Deeksha`, offline status, zero uncaught page exceptions; no backend or AI build. |
| Maintained documentation links | Passed: 10 documents, 58 relative links, no missing local targets. |
| `git diff --check` | Passed; Git emitted only local LF/CRLF conversion notices. |
| License, asset, shared-driver, and lockfile diffs | Unchanged. |
| Local env/runtime ignore checks | Private envs, runtime config, session logs, browser-profile paths, and test transcripts ignored; example env exceptions preserved. |
| Current-tree credential literal-pattern scan | No matching filenames for the checked long provider/runtime-key and private-key patterns. Not an exhaustive audit or a Git-history scan; history was not sanitized. |

A final clean rerun passed **all 503 tests across all 17 files in one run**,
exit 0, in 45.95 seconds. It used `NODE_OPTIONS=--max-old-space-size=768
--no-experimental-webstorage`, one worker, no file parallelism and
`--maxConcurrency=1`. No source changes were needed for that rerun.

The frontend corrections cover nullable portal selections, serialized block IDs, dashboard status normalization, React ref initialization, question/tool payload validation, and component/test contract alignment. Regression coverage includes portal selections, device ID preservation/fallback, dashboard statuses, question payloads, and the Rules sidebar action. No tsconfig relaxation, test exclusion, blanket suppression, dependency change, or backend change was used. No application source changed after the successful build.

## Reproduce Focused Checks

Frontend commands, from the repository root in PowerShell:

```powershell
$env:NODE_OPTIONS = '--max-old-space-size=768'
npm run build --prefix frontend
$tests = @(
  'src/components/BlockCanvas/blockDefinitions.test.ts'
  'src/components/BlockCanvas/blockInterpreter.test.ts'
  'src/components/BlockCanvas/blockInterpreter.device.test.ts'
  'src/components/BlockCanvas/WorkspaceSidebar.test.tsx'
  'src/components/BottomBar/BoardOutput.test.tsx'
  'src/components/BottomBar/BottomBar.test.tsx'
  'src/components/Meeting/FacePreview.test.tsx'
  'src/components/Meeting/TestDashboardCanvas.test.tsx'
  'src/components/Skills/SkillFlowEditor.test.tsx'
  'src/components/Skills/SkillQuestionModal.test.tsx'
  'src/components/shared/BoardDetectedModal.test.tsx'
  'src/components/shared/HumanGateModal.test.tsx'
  'src/components/shared/QuestionModal.test.tsx'
  'src/hooks/useBuildSession.test.ts'
  'src/hooks/useWebSocket.test.ts'
  'src/lib/examples/examples.test.ts'
  'src/lib/nuggetFile.test.ts'
)
npm run test --prefix frontend -- @tests --maxWorkers=1 --no-file-parallelism --maxConcurrency=1
$env:NODE_OPTIONS = '--max-old-space-size=768 --no-experimental-webstorage'
npm run test --prefix frontend -- src/components/BottomBar/BottomBar.test.tsx --maxWorkers=1 --no-file-parallelism --maxConcurrency=1
```

Files and test cases ran sequentially. Disabling Node's experimental web storage leaves jsdom's browser storage active; no storage assertions were removed. API/WebSocket activity in these tests was mocked; no credentials, providers, or external network calls were used.

Backend command, from `backend/`:

```sh
node node_modules/vitest/vitest.mjs run src/utils/dag.test.ts src/utils/specValidator.test.ts --maxWorkers=1 --no-file-parallelism
```

For the recorded backend run, provider variables were removed, dotenv targeted a nonexistent private file, and a private Node preload blocked non-loopback socket connections. The selected modules are pure DAG/schema utilities and do not instantiate provider clients. The command alone does not reproduce those additional environment safeguards.

## Continuous Integration

`.github/workflows/portfolio-checks.yml` uses SHA-pinned actions and read-only repository permissions. It checks tracked working-tree files for disallowed local/runtime files and common credential signatures, including Google `AIza` keys. Legitimate source and asset `build` directories are permitted. This is not an exhaustive secret audit or a Git-history scan.

The frontend job uses Node 22, installs only frontend dependencies with lifecycle scripts disabled, builds with a 768 MB heap, and runs the same 17-file selection with one worker, no file parallelism, and `--maxConcurrency=1`. Tests use `--no-experimental-webstorage` from the outset. The existing `ci.yml` remains separate and unchanged. These local records do not establish a successful GitHub Actions run.

## Limits

Full frontend/backend suites, backend lint, backend/Electron/Next.js builds, packaged installers, provider-backed planning/agents/meetings, runtime speech, device connectivity/firmware, Cloud Run, and external portals were not verified. Dependency audit was not run; successful installation is not a dependency-security clearance.

This remains a local prototype. Authentication, sandboxing, durable multi-user storage, consent, and child-safety mechanisms require independent assessment before deployment. Any historical credentials require separate review and rotation; current-tree checks do not resolve historical exposure.
