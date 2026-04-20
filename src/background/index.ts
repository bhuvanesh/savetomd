interface DownloadMsg {
  type: 'savetomd/download';
  filename: string;   // already includes subfolder prefix, e.g. "SaveToMD/<name>.md"
  contents: string;
}

type DownloadResponse =
  | { ok: true; filename: string; id: number }
  | { ok: false; reason: 'write_failed' };

// MV3 service workers cannot use URL.createObjectURL, so we ship the markdown
// as a base64 data URL to chrome.downloads.download.
function toDataUrl(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return `data:text/markdown;charset=utf-8;base64,${btoa(binary)}`;
}

chrome.runtime.onMessage.addListener((msg: unknown, _sender, sendResponse) => {
  if (!msg || typeof msg !== 'object') return false;
  const m = msg as { type?: string };
  if (m.type !== 'savetomd/download') return false;

  const req = msg as DownloadMsg;
  (async (): Promise<void> => {
    try {
      const id = await chrome.downloads.download({
        url: toDataUrl(req.contents),
        filename: req.filename,
        conflictAction: 'uniquify',
        saveAs: false,
      });
      sendResponse({ ok: true, filename: req.filename, id } satisfies DownloadResponse);
    } catch (err) {
      console.error('[SaveToMD] download failed', err);
      sendResponse({ ok: false, reason: 'write_failed' } satisfies DownloadResponse);
    }
  })();
  return true; // keep channel open for async sendResponse
});

chrome.commands.onCommand.addListener((command) => {
  if (command !== 'save-post') return;
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const id = tabs[0]?.id;
    if (id !== undefined) chrome.tabs.sendMessage(id, { type: 'savetomd/shortcut' }).catch(() => {});
  });
});

chrome.action.setTitle({ title: 'SaveToMD' }).catch(() => {});
