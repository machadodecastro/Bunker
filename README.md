# Bunker 0.1.2
**Your Code. Your AI. Your Machine.**

Bunker is a local coding assistant for desktop VSCodium and VS Code 1.90+. MIT licensed. No extension runtime dependencies or telemetry. JavaScript/CommonJS on Node.js; no Python server required.

## Install and run
1. Install desktop VSCodium or VS Code and Ollama from https://ollama.com/download.
2. Disable Ollama cloud features before use: see https://docs.ollama.com/faq. Set `OLLAMA_NO_CLOUD=1` in the environment of the Ollama server (restart an already running service), or configure `disable_ollama_cloud: true` in its server configuration. Bunker sets the variable when it starts its own server. It cannot verify the cloud settings of an externally started server.
3. Open a trusted local workspace. For source testing, open this directory in the editor and press F5, or run `codium --extensionDevelopmentPath=/absolute/path/to/Bunker`. Open a separate sample workspace in the development host.
4. Click the Bunker shield in the activity bar, then Refresh or Start Ollama. Install opens the official installer site; it does not silently install software. If Ollama is not on PATH, set `bunker.executable` to its full executable path in user settings.
5. Enter `qwen2.5-coder:7b` or another locally downloadable model tag and click Download. Select a model. Download requires internet and sufficient disk space. Smaller options include `qwen2.5-coder:1.5b` and `qwen2.5-coder:3b`. Model licenses vary.
6. Ask: enter a prompt; optionally attach the active file/selection. Edit: open an existing local source file, select a region (or leave selection empty for full file), choose Edit and enter an instruction. Create: select Create and enter a new relative path in an existing folder, e.g. `hello.py`. Review the diff, click Apply, confirm the modal. Existing-file edits are left unsaved for normal editor review/undo; new files are written to disk. Discard rejects the proposal. Ctrl+Enter sends a prompt. Stop cancels a running request.

## Build and package
Node.js 22 recommended for development. No dependency installation needed for syntax checks and core tests:

```sh
npm run compile
npm test
npm install
npm run package
codium --install-extension bunker-0.1.2.vsix
```

Alternatively use `code --install-extension bunker-0.1.2.vsix`. Packaging requires internet to obtain official VSCE tooling. The publisher `bunker-local` is a placeholder: change to a namespace you own before publishing. Add your real repository URL to package.json.

## Publish
Create a GitHub repo, commit these sources and push. Build the VSIX with the command above and attach it to a GitHub Release. VSCodium uses Open VSX: create an account, accept publisher terms, obtain a token and create your namespace using `npx ovsx create-namespace YOUR_NAMESPACE -p "$OVSX_TOKEN"`; then publish `npx ovsx publish bunker-0.1.2.vsix -p "$OVSX_TOKEN"`. Never commit tokens. For the Microsoft marketplace use its own publisher account and `npx @vscode/vsce publish --packagePath bunker-0.1.2.vsix`. Review current registry requirements before release. See https://github.com/eclipse-openvsx/openvsx/wiki/Publishing-Extensions and https://code.visualstudio.com/api/working-with-extensions/publishing-extension.

## Privacy and limitations
- The extension sends requests only to `http://127.0.0.1:11434` and rejects redirects and obvious cloud model tags/remote metadata. This is defense in depth, not proof that an externally configured Ollama cannot use cloud inference. Disable cloud on the server; for strict isolation, block outbound traffic after downloading models. Downloads and clicking Install require internet.
- No automatic project scanning; Ask includes source only when explicitly checked. Chat context remains in memory and is cleared by Clear chat or extension restart. Switching models does not clear history automatically. Sensitive filename checks are heuristic and cannot identify every secret. Never attach secrets.
- Edits require a trusted local workspace, an explicit diff proposal and confirmation. File creation rejects traversal, existing files and parents outside the workspace. Not a hardened OS sandbox; do not use with adversarial concurrent filesystem mutations. No automatic command execution. Generated code is untrusted and must be reviewed.
- Supports existing local files and new files in existing local folders, one file per proposal. No autonomous multi-file agent, terminal, embeddings, autocomplete, persistent memory or browser extension yet. Context size is configurable; smaller models may truncate or produce invalid code. No guarantee of code correctness. Desktop remote workspaces (SSH/WSL/container) are not supported by this release.
- Tested with Node syntax checks and unit tests; GUI integration and live model inference still need validation in a real desktop editor. See TESTING.md.

### Debug startup (0.1.1)
Open the folder containing package.json, trust the workspace if appropriate, then press F5. The development host opens the same folder and requests focus on Bunker. If needed run Bunker: Open Assistant. Inspect Output > Bunker and Log (Extension Host) for errors. Requires editor version 1.90 or newer.

## Automatic CPU/GPU (0.1.2)
Ollama decides device placement; Bunker never sends `num_gpu` or overrides GPU visibility. Context defaults to 2048 tokens on a fresh configuration. Existing user settings are preserved; use the sidebar context selector to reduce to 1024 or 2048 if necessary. This does not guarantee GPU use or resolve driver/model failures. Inspect `ollama ps` while inference is running and the Bunker Output channel for requested context. Restart the extension host after replacing the source.
