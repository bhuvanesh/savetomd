# Chrome Web Store Listing — SaveToMD 1.0.0

Drafts for every text field and asset the Chrome Web Store submission form will ask for. Edit before submitting.

---

## Item name

`SaveToMD — LinkedIn posts as markdown`

(Limit: 75 chars. Current: 43.)

## Short description

`Save any LinkedIn post as a clean markdown file with one click. No account, no cloud, no telemetry.`

(Limit: 132 chars. Current: 100.)

## Detailed description

```
SaveToMD turns every LinkedIn post into a clean markdown file with one click.

— Hover any post on linkedin.com and a small "Save as MD" button appears next to the three-dots menu.
— Click it. The post is written to your Downloads folder as a .md file with YAML frontmatter (author, URL, date, engagement, media, hashtags).
— Or press Cmd/Ctrl + Shift + S to save the post you're hovering — no mouse needed.

WHAT GETS CAPTURED
• Author name, profile URL, and headline
• Full post body (including text hidden behind "see more")
• Posted-at timestamp
• Engagement counts at capture time (reactions, comments, reposts)
• Media URLs — images, videos, and document-carousel slides
• Hashtags, written into the file's tags: frontmatter
• Repost chain — original author + reposter both recorded

WHAT YOU CAN CONFIGURE
• Filename template with {date}, {author}, {slug}, {post-id} tokens
• Subfolder under Downloads (default: SaveToMD/<author>/<date>-<slug>.md)
• Hover-only or always-visible button
• Save to file OR copy markdown to clipboard
• Toggle engagement metrics on/off

PRIVACY
SaveToMD makes zero network requests of its own. There is no server, no account, no analytics, no telemetry, no third-party SDKs. Your settings are stored locally in your browser. Posts you save go straight to your local Downloads folder. That's it.

PERMISSIONS
• storage — to persist your six preferences on your device
• downloads — to write the markdown file to your Downloads folder
• access to linkedin.com — the script that reads post content only runs on LinkedIn

WHY MARKDOWN
Markdown is durable, plain-text, and works with every note app worth using — Obsidian, Bear, Logseq, VS Code, Notion (via import), or just a folder full of files. Build a personal library of the posts that taught you something, without depending on LinkedIn's UI to find them later.
```

## Category

Productivity

## Language

English

## Single purpose statement

> SaveToMD's single purpose is to let users save individual LinkedIn posts as markdown files to their local Downloads folder for personal archival.

## Permission justifications

**`storage`**
> Used to persist the user's six settings (save target, filename template, subfolder, button visibility, engagement-metrics toggle, and stored value version) via `chrome.storage.local`. No data is transmitted off the device.

**`downloads`**
> Used to write the captured markdown file into the user's Downloads folder via `chrome.downloads.download`. This is the core function of the extension.

**Host permission `https://www.linkedin.com/*`**
> Required so the content script that reads post DOM and injects the "Save as MD" button can run on every LinkedIn page where posts appear (feed, profile activity, single post pages, search results). The extension does not run on any other host.

**Remote code use**
> No. The extension bundles all code locally; no external scripts are loaded at runtime.

## Data usage disclosures (Web Store privacy form)

For each category, mark the following:

| Data type | Collected? |
|---|---|
| Personally identifiable information | No |
| Health information | No |
| Financial and payment information | No |
| Authentication information | No |
| Personal communications | No |
| Location | No |
| Web history | No |
| User activity | No |
| Website content | **Yes — processed locally only, not transmitted** |

For "Website content": tick "I do not sell or transfer user data to third parties outside of the approved use cases", "I do not use or transfer user data for purposes unrelated to my item's single purpose", "I do not use or transfer user data to determine creditworthiness or for lending purposes".

## Privacy policy URL

Host `PRIVACY.md` somewhere reachable by URL — easiest options:
- Push the repo to GitHub and link the rendered `PRIVACY.md` (e.g. `https://github.com/<you>/savetomd/blob/main/PRIVACY.md`).
- Or paste the contents into a public GitHub Gist and link the Gist URL.
- Or publish via GitHub Pages.

The URL must be publicly accessible and resolve when the reviewer clicks it.

## Required visual assets

| Asset | Spec | Status |
|---|---|---|
| Store icon | 128×128 PNG | ✅ `public/icon-128.png` |
| Small promo tile | 440×280 PNG/JPG | ⛔ TODO |
| Marquee promo tile | 1400×560 PNG/JPG | optional |
| Screenshot 1 | 1280×800 or 640×400 PNG/JPG | ⛔ TODO |
| Screenshot 2–5 | same | optional but recommended |

### Suggested screenshots

1. **Hero shot** — a LinkedIn feed post with the SaveToMD button visible and the cursor on it. Caption: "One click. Saved."
2. **Output file** — the resulting `.md` file open in Obsidian or VS Code, frontmatter visible at the top. Caption: "Clean markdown. Frontmatter included."
3. **Settings panel** — the extension popup showing the six controls. Caption: "Six settings. Everything else is one click."
4. **Keyboard shortcut** — same hero shot but with `Cmd+Shift+S` overlaid. Caption: "Save without taking your hand off the keyboard."
5. **Folder view** — a Finder/Explorer window showing files organized by author. Caption: "Your library, your folders, your files."

## Pre-submission checklist

- [ ] `npm run package` produces `savetomd-1.0.0.zip` cleanly.
- [ ] `dist/manifest.json` version matches `package.json` version.
- [ ] Icons in `dist/` are 16/48/128 (script verifies this).
- [ ] Privacy policy is hosted at a public URL.
- [ ] At least one 1280×800 or 640×400 screenshot is ready.
- [ ] 440×280 small promo tile is ready.
- [ ] Detailed description is finalized.
- [ ] Permission justifications copied into the submission form.
- [ ] Single purpose statement copied into the submission form.
