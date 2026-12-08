# Manual acceptance tests (not yet executed)
- Open extension development host with F5, verify icon and panel in light/dark themes.
- With Ollama stopped, verify offline indicator, then Start Ollama and Refresh.
- Download a small local model; verify progress, cancellation, selection, and deletion confirmation.
- Ask a coding question and verify incremental text. Stop a long answer.
- Create an existing-folder path hello.py; inspect diff, discard, repeat and apply. Verify existing-file paths and ../ are rejected.
- Open hello.py, select a line, edit it and inspect the full-document diff. Confirm Apply, undo, save. Modify source after generating a proposal and verify stale proposal is rejected.
- Verify .env attachment is rejected; verify cloud tags rejected. Test network isolation after model download and cloud disabled in Ollama.
- Build via VSCE and install in both desktop VSCodium and VS Code on supported platforms.
