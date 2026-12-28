# Documentation

## Start Here

- [Repository overview](../README.md)
- [Local setup and environment](getting-started.md)
- [Architecture and build sequence](architecture.md)
- [Verification and limitations](verification.md)
- [Local frontend screenshots](screenshots/README.md)

## Reference

- [API reference](api-reference.md)
- [Block reference](block-reference.md)
- [User manual](manual/README.md): detailed workflows; some legacy UI terminology remains.
- [Device plugins](device-plugins.md) and [creating a plugin](creating-device-plugins.md)
- [BOX-3 macOS setup](box3-mac-setup.md), [firmware build](guides/box3-firmware-build.md), and [wake-word training](guides/wake-word-training.md)
- [Desktop packaging](packaging.md)

## Code Entry Points

| Area | Source |
| --- | --- |
| App shell | [App.tsx](../frontend/src/App.tsx) |
| Blocks to specification | [blockInterpreter.ts](../frontend/src/components/BlockCanvas/blockInterpreter.ts) |
| Specification validation | [specValidator.ts](../backend/src/utils/specValidator.ts) |
| API and WebSocket composition | [server.ts](../backend/src/server.ts) |
| Build coordinator | [orchestrator.ts](../backend/src/services/orchestrator.ts) |
| Device discovery | [deviceRegistry.ts](../backend/src/services/deviceRegistry.ts) |
| Desktop shell | [main.ts](../electron/main.ts) |

Historical PRDs, implementation plans, review notes, and captured test transcripts were archived outside the checkout during portfolio cleanup. They are not current setup instructions or verification evidence. Existing licenses, asset licenses, and source attribution remain in the repository.
