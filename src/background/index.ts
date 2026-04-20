import { readHandle, verifyPermission, writeFile } from '@/lib/folder-handle';

interface WriteToFolderMsg {
  type: 'savetomd/write-to-folder';
  filename: string;
  contents: string;
}

type WriteResponse =
  | { ok: true; filename: string }
  | { ok: false; reason: 'no_handle' | 'folder_revoked' | 'write_failed' };

chrome.runtime.onMessage.addListener((msg: unknown, _sender, sendResponse) => {
  if (!msg || typeof msg !== 'object') return false;
  const m = msg as { type?: string };
  if (m.type !== 'savetomd/write-to-folder') return false;

  console.info('[SaveToMD] SW received savetomd/write-to-folder');
  const req = msg as WriteToFolderMsg;
  (async (): Promise<void> => {
    const handle = await readHandle();
    if (!handle) {
      console.info('[SaveToMD] SW: no_handle — folder never picked or IDB empty');
      chrome.action.setBadgeText({ text: '!' }).catch(() => {});
      chrome.action.setBadgeBackgroundColor({ color: '#b3261e' }).catch(() => {});
      sendResponse({ ok: false, reason: 'no_handle' } satisfies WriteResponse);
      return;
    }
    const ok = await verifyPermission(handle, true);
    if (!ok) {
      console.info('[SaveToMD] SW: folder_revoked — permission not granted');
      chrome.action.setBadgeText({ text: '!' }).catch(() => {});
      chrome.action.setBadgeBackgroundColor({ color: '#b3261e' }).catch(() => {});
      sendResponse({ ok: false, reason: 'folder_revoked' } satisfies WriteResponse);
      return;
    }
    try {
      const finalName = await writeFile(handle, req.filename, req.contents);
      console.info('[SaveToMD] SW: wrote file', finalName);
      chrome.action.setBadgeText({ text: '' }).catch(() => {});
      sendResponse({ ok: true, filename: finalName } satisfies WriteResponse);
    } catch (err) {
      console.error('[SaveToMD] folder write failed', err);
      sendResponse({ ok: false, reason: 'write_failed' } satisfies WriteResponse);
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
