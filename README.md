# Deeksha

An educational, block-based project builder: arrange goals, features, rules, and agent roles in Blockly, then submit a structured specification to an AI build pipeline.

This repository is a development prototype, not a hosted service or a claim of production adoption. The editor can be explored locally without credentials; generating projects uses external services and may incur charges.

## What Is Implemented

- React 19 + TypeScript + Blockly workspace with bundled examples, skills, rules, and project import/export.
- Express 5 REST API and WebSocket events for planning, dependency-aware agent execution, testing, human approval gates, and deployment progress.
- Claude Agent SDK integration, per-project Git history, requirement/test traceability, and build monitoring views.
- Electron desktop shell and manifest-driven ESP32/Cloud Run integrations. Hardware, cloud deployment, and voice runtime require additional setup and are not validated by the frontend preview.

## Local Preview (No API Key)

Use Node.js **22.12+** and npm. From the repository root:

```sh
npm ci --prefix frontend --ignore-scripts --no-audit --no-fund
npm run dev --prefix frontend -- --host 127.0.0.1 --port 5173 --strictPort
```

Open <http://localhost:5173>. Choose a bundled example and inspect or edit the blocks. The backend is deliberately absent: the readiness indicator remains offline, device discovery is unavailable, and **GO / agent chats / deployment do not work**. No API key is needed for this path.

For the backend, Electron, environment variables, and verification commands, see [Local Setup](docs/getting-started.md).

## Screenshots

![Local Blockly editor with a bundled website example and offline backend](docs/screenshots/workspace.png)

See [the screenshot gallery](docs/screenshots/README.md) for real local frontend captures and their exact scope. These show editor state, not successful AI builds, customer deployments, or production results.

## Architecture

```mermaid
flowchart LR
  UI[React + Blockly] -->|NuggetSpec / REST| API[Express server]
  API --> Plan[Plan task DAG]
  Plan --> Execute[Execute agents]
  Execute --> Test[Test generated project]
  Test --> Deploy[Local preview / optional targets]
  API -->|WebSocket events| UI
  Execute -. external service .-> Claude[Anthropic / Claude Agent SDK]
```

The backend keeps sessions in memory, with JSON checkpoints for recovery; generated projects have their own working directories. [Architecture and build sequence](docs/architecture.md) document the real service boundaries and trust implications.

## Project Map

| Path | Purpose |
| --- | --- |
| `frontend/` | Editor, example projects, build/meeting views, frontend tests |
| `backend/` | API, orchestration phases, runtime, service tests |
| `electron/` | Desktop main process, preload bridge, settings |
| `devices/` | Device manifests, templates, shared drivers, firmware sources |
| `scripts/` | Build and installation tooling |
| `docs/` | Setup, diagrams, API reference, user and hardware guides |

## Status and Limitations

Local checks passed the production frontend build, 503 focused frontend tests
and 175 backend DAG/schema tests. These do not validate live AI or deployment.

Full CI also passed 1,475 frontend and 2,864 backend tests. Known dependency
findings remain, including two critical backend findings; see
[Dependency Security](docs/dependency-security.md) before running the server.

- AI builds, meetings, and text runtime require an Anthropic key. Voice runtime additionally uses OpenAI. The preview does not exercise either provider.
- Cloud Run deployment invokes `gcloud`; device deployment can flash attached hardware. Neither is part of the safe preview or portfolio verification.
- Agent tools can execute commands and write files. Use a disposable workspace, inspect permissions, and do not treat the app as a security sandbox.
- The browser development client uses a fixed development bearer token; keep the server on loopback. This is not a public multi-user deployment configuration.
- Content filtering and consent-related code are prototype mechanisms, not a child-safety or regulatory-compliance certification. Do not use real children's data for demos.
- Test/build results and known blockers are recorded in [Verification](docs/verification.md); a compiled bundle alone is not evidence that every integration works.

## Documentation and Attribution

[Documentation index](docs/INDEX.md) · [API reference](docs/api-reference.md) · [User manual](docs/manual/README.md) · [Device plugins](docs/device-plugins.md)

The existing [MIT license](LICENSE), copyright notice, contributor history, and bundled asset-license PDFs are retained. Third-party driver notices in `devices/_shared/` are also retained. Portfolio documentation does not assert sole authorship of the existing implementation. Legacy identifiers in the code and manual have not been comprehensively renamed.
