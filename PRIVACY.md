# SaveToMD Privacy Policy

_Last updated: 2026-04-24_

SaveToMD is a Chrome extension that saves LinkedIn posts as markdown files on your local machine. This policy describes what the extension does — and does not — do with your data.

## Data we collect

**None.** SaveToMD does not collect, transmit, sell, or share any personal information.

There is no server, no account, no analytics, no telemetry, no remote logging, no advertising, and no third-party SDKs.

## Data the extension processes locally

When you click the "Save as MD" button (or press the keyboard shortcut) on a LinkedIn post, the extension reads the contents of that post from the page DOM in your browser:

- Author name, profile URL, and headline (when present)
- Post body text
- Posted-at timestamp (when present)
- Engagement counts (reactions, comments, reposts) at the moment of capture
- Media URLs (images, videos, document carousel slides)
- Hashtags found in the post body
- The post's permalink and activity ID

This data is formatted into a markdown file and written to your local Downloads folder via Chrome's `downloads` API. It is not transmitted to any server controlled by SaveToMD or any third party.

## Settings storage

Six user preferences (save target, filename template, subfolder, button visibility, engagement metrics toggle) are stored in `chrome.storage.local`. This storage is local to your browser profile and is never transmitted off your device by the extension.

## Permissions explained

- `storage` — to persist your settings on your device.
- `downloads` — to save the markdown file to your Downloads folder.
- `host_permissions: https://www.linkedin.com/*` — the content script that reads post DOM only runs on linkedin.com pages.

## Network activity

The extension makes **no network requests of its own**. The browser may, of course, continue to load LinkedIn normally — but the extension does not initiate any fetches, beacons, or telemetry pings.

## Changes to this policy

If the extension's behavior changes in a way that affects what is described above, this document will be updated and the version published in the Chrome Web Store will reflect the new policy.

## Contact

For questions, open an issue at https://github.com/bhuvanesh/savetomd.
