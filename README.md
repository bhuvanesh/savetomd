# SaveToMD

Save LinkedIn posts as clean markdown files. One click. No account. No cloud. No telemetry.

A Chrome (Manifest V3) extension that adds a "Save as MD" button to every LinkedIn post. Click it, and the post — author, body, date, engagement, media URLs, repost chain — is written as a `.md` file to your Downloads folder.

## Features

- **One click per post.** Hover any post → click "Save as MD" → file lands in Downloads.
- **Keyboard shortcut.** `Cmd/Ctrl + Shift + S` saves the hovered (or viewport-center) post.
- **Clean markdown.** YAML frontmatter for author / url / date / engagement; body preserved with paragraph breaks.
- **Hashtags & media.** Hashtags become `tags:`; image, video, and document-carousel URLs go into `media:`.
- **Reposts handled.** Repost banner detected and recorded as `reposted_by:` in frontmatter.
- **Configurable filename.** Tokens: `{date}`, `{author}`, `{slug}`, `{post-id}`. Use `/` to nest into subfolders.
- **Configurable subfolder.** Default lands files at `Downloads/SaveToMD/<author>/<date>-<slug>.md`.
- **Clipboard mode.** Optional: copy markdown to clipboard instead of writing a file.
- **Fully local.** Zero network calls. Zero accounts. Zero analytics.

## Install (from source)

```bash
npm install
npm run build
```

Then in Chrome: `chrome://extensions` → enable Developer mode → "Load unpacked" → select the `dist/` folder.

## Develop

```bash
npm run dev          # vite watch mode for the panel + background
npm test             # vitest run
npm run typecheck    # tsc on src/ and config files
```

After `npm run dev`, reload the extension in `chrome://extensions` to pick up changes.

## Package for the Chrome Web Store

```bash
npm run package
```

Builds, runs typecheck + tests, and writes `savetomd-<version>.zip` ready to upload. The script verifies all required files are present and that icons are correctly sized (not placeholders).

## Privacy

SaveToMD does not transmit any data anywhere. See [PRIVACY.md](./PRIVACY.md) for the full statement.

## Permissions

| Permission | Why |
|---|---|
| `storage` | Persist your six settings (filename template, subfolder, etc.) via `chrome.storage.local`. Never leaves your machine. |
| `downloads` | Write the saved markdown file to your Downloads folder. |
| `host_permissions: https://www.linkedin.com/*` | The content script that reads post content runs only on linkedin.com. |

## License

MIT — see [LICENSE](./LICENSE).
