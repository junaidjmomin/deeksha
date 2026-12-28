# Local Frontend Screenshots

These are unedited captures of the actual React/Blockly app running locally, not product mockups. No backend was started, no provider key was supplied, and GO was not pressed. The visible **Offline** badge is intentional.

## Bundled Example Picker

![First-launch example picker in the local app](example-picker.png)

The first-launch modal lists examples shipped in `frontend/src/lib/examples/`. Their descriptions express intended build goals; they are not evidence that those projects were generated or deployed during capture.

## Blockly Workspace

![Bundled My First Website blocks loaded into the editor](workspace.png)

The real example-card click loaded eight blocks into the editor. No build, test result, agent output, production/customer data, or financial metric was injected. Existing UI details, including unresolved skill/rule dropdown labels, have not been retouched.

## Capture Method

- Vite frontend only: `npm run dev --prefix frontend -- --host 127.0.0.1 --port 5173 --strictPort`.
- Headless Chrome launched through its local CLI with a newly created, isolated user-data directory; no existing browser profile, cookies, or login store was read.
- Chrome DevTools Protocol enabled page inspection and the real example-button click, then `Page.captureScreenshot` saved PNGs at **1440 x 1000**, device scale 1.
- Nonlocal page requests were blocked, and Chrome background networking/sync/extensions were disabled. No API responses, build histories, or deployment outcomes were mocked.
- Smoke observation: document title `Deeksha`, eight rendered Blockly blocks after selection, offline status, zero uncaught page exceptions.

To inspect the same states, follow the [keyless setup](../getting-started.md), use a fresh browser profile, and select **My First Website**. The [verification report](../verification.md) separately records the failing TypeScript build; these dev-server captures do not imply a successful production build.
