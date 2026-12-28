# Tevm Playground

[Open the playground](https://playground.tevm.app) to edit files in a browser-based WebContainer.

## Source guide

- [TevmPlayground](./app/components/TevmPlayground.tsx) connects the file explorer, Monaco editor and execution panel to the same workspace.
- [Editor and file hooks](./app/hooks/) handle edits, file creation and tree updates. They use [WebContainer and storage helpers](./app/web-container/) to write files and restore them from this browser’s local storage.
- The [WebContainer API reference](./webcontainer.md) covers the filesystem and process APIs.

Wait for saving to finish before reloading. If a write fails, use **Retry** while the draft is still open. Clearing site data removes saved files.
