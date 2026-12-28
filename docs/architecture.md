# Architecture

These diagrams describe the checked-in implementation, not a future deployment or a production availability claim. See [verification](verification.md) for the subset exercised locally.

## Components and Boundaries

```mermaid
flowchart TB
  subgraph Local[Local development machine]
    Desktop[Optional Electron main process]
    UI[React / Blockly editor]
    API[Express REST + WebSocket server]
    Validate[Zod NuggetSpec validation]
    Orch[Orchestrator]
    Phases[Plan / Execute / Test / Deploy phases]
    Projects[Generated project directory + Git + .deeksha metadata]
    Sessions[SessionStore: memory + JSON checkpoints]
    Registry[DeviceRegistry: devices/*/device.json]
    Runtime[Agent runtime: identities / conversations / consent / knowledge]
    Desktop -->|IPC auth / settings| UI
    Desktop -->|packaged server startup| API
    UI -->|REST commands| API
    API -->|WebSocket events| UI
    API --> Validate --> Orch --> Phases
    API --> Sessions
    API --> Registry
    API --> Runtime
    Phases --> Projects
  end
  Phases -. planning / SDK agents / narration .-> Anthropic[Anthropic]
  Runtime -. text turns .-> Anthropic
  Runtime -. optional STT / TTS .-> OpenAI[OpenAI]
  Phases -. opt-in deploy / portals .-> Integrations[USB devices / MCP or CLI tools / Google Cloud Run]
```

- [App.tsx](../frontend/src/App.tsx) composes workspace, build-session, and meeting contexts. [blockInterpreter.ts](../frontend/src/components/BlockCanvas/blockInterpreter.ts) turns the Blockly workspace into `NuggetSpec`; [specValidator.ts](../backend/src/utils/specValidator.ts) validates the backend input.
- [server.ts](../backend/src/server.ts) wires route modules and WebSocket upgrades. Vite proxies `/api` and `/ws` during development; the packaged server can serve built static frontend files.
- [orchestrator.ts](../backend/src/services/orchestrator.ts) delegates to phase services. Agent tasks run through [agentRunner.ts](../backend/src/services/agentRunner.ts); the execution pool is dependency-aware and capped by `MAX_CONCURRENT_TASKS` (currently 3).
- [deviceRegistry.ts](../backend/src/services/deviceRegistry.ts) loads plugin manifests. Hardware and cloud branches are optional deploy paths, not prerequisites for editing blocks.
- [turnPipeline.ts](../backend/src/services/runtime/turnPipeline.ts) handles text conversations; [audioPipeline.ts](../backend/src/services/runtime/audioPipeline.ts) adds OpenAI transcription/synthesis around that text loop.

## Build Session Sequence

```mermaid
sequenceDiagram
  actor User
  participant UI as React / Blockly
  participant API as Session REST + WebSocket
  participant O as Orchestrator
  participant AI as Anthropic / Agent SDK
  participant Disk as Project files + Git
  participant T as Test / Deploy services
  User->>UI: Arrange blocks; press GO
  UI->>UI: Interpret workspace into NuggetSpec
  UI->>API: POST /api/sessions
  API-->>UI: Session ID
  UI->>API: Connect /ws/session/:id with dev/desktop auth
  UI->>API: POST /api/sessions/:id/start with spec
  API->>API: Validate spec and workspace path
  API->>O: Run session
  O->>AI: Plan task DAG
  AI-->>O: Tasks and agent assignments
  O->>Disk: Set up project workspace
  loop Dependency-ready tasks, bounded parallelism
    O->>AI: Execute role-specific agent task
    AI->>Disk: Tool-driven file changes
    AI-->>O: Output / completion
    O->>Disk: Context summary + task commit
    O-->>API: Progress events
    API-->>UI: Stream events over WebSocket
    opt Human gate / agent question
      API-->>UI: Request user response
      User->>UI: Approve or answer
      UI->>API: Gate / answer endpoint
      API->>O: Resume waiting task
    end
  end
  O->>T: Run generated-project tests
  T-->>O: Test results and coverage when available
  opt Deployment requested by spec
    O->>T: Local web preview / device flash / cloud or CLI path
  end
  O-->>API: Session complete or error
  API-->>UI: Final status
```

The sequence depicts the intended code path, not a build executed during this cleanup. Error, cancellation, retry, fix, and launch branches are omitted for readability. Fix creates a targeted task and reruns tests; launch serves existing output without rebuilding. See [sessions.ts](../backend/src/routes/sessions.ts) and the [API reference](api-reference.md).

## Storage and Trust

| Data | Implementation |
| --- | --- |
| Editor workspace, skills, rules, portals | Browser localStorage; project import/export uses a ZIP-based `.deeksha` file |
| Build sessions | In-memory store; JSON recovery files under the OS temp directory's `.deeksha-sessions` folder |
| Generated project | User-selected or temporary directory, its own Git repo, and `.deeksha/` context/log/health metadata |
| Runtime identities and conversations | Process-local stores; not a durable shared database |
| Desktop provider key | Electron settings path uses `safeStorage`; never a repository configuration file |

The standalone development server binds to loopback by default. It and the browser client share a fixed development bearer token; Electron can exchange a generated token through IPC. That is a local development mechanism, not production authentication.

Command execution, generated code, CLI/MCP portals, cloud tools, and USB flashing cross trust boundaries. Permission checks and sanitized child environments do not turn the host into a sandbox. Use disposable workspaces and no personal/child data for evaluation. Content filters, consent tracking, and usage limits are implementation features, not evidence of legal compliance or comprehensive safety.
