# Local Setup

## Requirements

Use Node.js **22.12+** and npm. Vite 7 requires a newer Node release than the previous blanket "20+" instruction; a current Node 22 LTS installation is the recommended baseline. Git is needed for generated-project history.

The root, `backend/`, and `frontend/` are separate npm projects, each with a lockfile. There are no npm workspaces. Run the commands below from the repository root unless stated otherwise.

## Frontend Only: Safe, Keyless Preview

```sh
npm ci --prefix frontend --ignore-scripts --no-audit --no-fund
npm run dev --prefix frontend -- --host 127.0.0.1 --port 5173 --strictPort
```

Open <http://localhost:5173>. The example picker loads bundled block workspaces; selecting one does not generate or deploy a project. The offline readiness badge and failed `/api` proxy requests are expected without the backend. Do not press GO expecting a build.

No `.env` file, backend, cloud account, device, or API key is required. Use a fresh browser profile when taking screenshots so saved personal workspaces are not included.

## Install the Full Development Toolchain

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm ci --prefix backend --ignore-scripts --no-audit --no-fund
npm ci --prefix frontend --ignore-scripts --no-audit --no-fund
```

`--ignore-scripts` intentionally skips the root hooks: `preinstall` kills processes on ports 8000/5173 and `postinstall` runs additional installs. It also skips Electron's binary download. For desktop development only, explicitly install that local binary after reviewing the dependency scripts:

```sh
node node_modules/electron/install.js
```

Native serial dependencies may need a platform-specific rebuild for hardware/Electron use; that path is not exercised by the frontend preview.

## Optional Backend

In a second terminal, start without provider credentials for degraded local API/device-manifest inspection:

```sh
npm run dev --prefix backend
```

This runs `tsx src/server.ts` (not watch mode) on `127.0.0.1:8000`. `npm run dev:watch --prefix backend` enables reloads. The frontend proxies `/api` and `/ws` to port 8000; `/api/health` is unauthenticated. Other `/api` routes require the development bearer token supplied by the browser client.

For **intentional paid AI use only**, copy `backend/.env.example` to `backend/.env` and supply your own new Anthropic key locally. Keep it untracked; never put a key in frontend variables. The backend loads dotenv relative to its working directory, so using `--prefix backend` matters. Startup and health checks contact Anthropic when a key is present. A missing key produces degraded health, not a server-start failure. Do not reuse credentials found in repository history.

| Variable | Scope / behavior |
| --- | --- |
| `ANTHROPIC_API_KEY` | Required for AI planning, execution, meetings, and text runtime; not for the editor |
| `OPENAI_API_KEY` | Optional; enables runtime speech transcription and synthesis |
| `CLAUDE_MODEL` | Optional agent/planner override; default in `backend/src/utils/constants.ts` |
| `NARRATOR_MODEL` | Optional narrator/meeting model override; default in the same constants file |
| `HOST` / `PORT` | Backend bind address and port; defaults `127.0.0.1` / `8000` |
| `CORS_ORIGIN` | Defaults to `http://localhost:5173` |
| `DEEKSHA_AUTH_TOKEN` | Standalone server override; the browser currently uses a fixed dev token, so overrides require client changes |
| `DEEKSHA_WORKSPACE_ROOT` | Optional workspace containment boundary used by path validation |
| `RUNTIME_URL` | Optional URL advertised to runtime devices; not needed for frontend exploration |

Keep the backend on loopback. Do not expose the development token or use this configuration as public hosting. Generated agents and portals can invoke tools; choose an empty disposable project directory, not this source checkout or another valuable repository.

## Desktop and Optional Integrations

After installing the Electron binary, `npm run dev:electron` builds the Electron sources and starts the three processes. This command and root `npm run dev` both have hooks that kill processes using the default ports. Prefer the separate commands above when sharing a development machine. Desktop startup has a settings flow for API keys; do not enter credentials for a keyless review.

Python tooling is needed only for relevant generated-project tests and device workflows. Install it in a project-local or private virtual environment, not globally. USB flashing, BOX-3 firmware builds, `gcloud` deployment, and live voice conversations need their own dependencies and credentials. See the [documentation index](INDEX.md); none are required or certified by the portfolio preview.

## Verification Commands

```sh
npm run build --prefix frontend
npm run lint --prefix frontend
npm test --prefix frontend
npm run lint --prefix backend
npm test --prefix backend
npm run build:backend
npm run build:electron
npm run test:electron
```

Run tests without provider credentials and with external API access blocked if you require an offline guarantee. Many integration tests mock providers/hardware and some start local HTTP servers. The root `build:frontend` command runs Vite without TypeScript checking; use the frontend package's `build` above for the stronger check. See [Verification](verification.md) for actual results rather than assuming all commands pass.
