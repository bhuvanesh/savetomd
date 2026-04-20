import { useEffect, useState } from 'preact/hooks';
import { loadSettings, saveSettings } from '@/lib/settings';
import type { Settings, SaveTarget, CapturedPost } from '@/lib/types';
import { DEFAULT_SETTINGS } from '@/lib/types';
import { storeHandle, readHandle, clearHandle } from '@/lib/folder-handle';
import { resolveFilename } from '@/lib/filename';

const PREVIEW_POST: CapturedPost = {
  postId: 'urn:li:activity:7123456789',
  url: 'https://www.linkedin.com/posts/paulgraham_activity-7123456789',
  author: { name: 'Paul Graham', url: '' },
  body: 'The best startup ideas seem like bad ideas at first.',
  capturedAt: new Date().toISOString(),
  type: 'post',
};

async function clearBadge(): Promise<void> {
  try { await chrome.action.setBadgeText({ text: '' }); } catch { /* ignore */ }
}

export function App() {
  const [s, setS] = useState<Settings>(DEFAULT_SETTINGS);
  const [folderName, setFolderName] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const [settings, handle] = await Promise.all([loadSettings(), readHandle()]);
      setS(settings);
      setFolderName(handle?.name ?? null);
      setLoaded(true);
    })();
  }, []);

  async function update(patch: Partial<Settings>): Promise<void> {
    const next = await saveSettings(patch);
    setS(next);
  }

  async function pickFolder(): Promise<void> {
    try {
      const handle: FileSystemDirectoryHandle = await (window as unknown as {
        showDirectoryPicker: (opts: { mode: 'readwrite' }) => Promise<FileSystemDirectoryHandle>;
      }).showDirectoryPicker({ mode: 'readwrite' });
      console.info('[SaveToMD] panel: picked folder', handle.name);
      await storeHandle(handle);
      console.info('[SaveToMD] panel: handle stored in IDB');
      setFolderName(handle.name);
      await update({ saveTarget: 'folder' });
      console.info('[SaveToMD] panel: settings saved, saveTarget=folder');
      await clearBadge();
    } catch (err) {
      console.info('[SaveToMD] folder picker canceled', err);
    }
  }

  async function disconnectFolder(): Promise<void> {
    await clearHandle();
    setFolderName(null);
    await update({ saveTarget: 'downloads' });
    await clearBadge();
  }

  async function openShortcuts(): Promise<void> {
    try {
      await chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
    } catch { /* ignore */ }
  }

  function onSelectTarget(value: SaveTarget): void {
    if (value === 'folder' && !folderName) {
      void pickFolder();
    } else {
      void update({ saveTarget: value });
    }
  }

  if (!loaded) {
    return <main class="w-80 p-4 text-sm text-slate-900 bg-white">Loading…</main>;
  }

  const folderRevoked = s.saveTarget === 'folder' && !folderName;

  return (
    <main class="w-80 p-4 text-sm text-slate-900 bg-white">
      <h1 class="font-semibold text-base mb-3">SaveToMD</h1>

      {folderRevoked && (
        <p class="mb-3 rounded bg-amber-50 px-2 py-1 text-xs text-amber-900">
          Folder access was revoked.{' '}
          <button class="underline" onClick={() => void pickFolder()}>
            Reconnect folder
          </button>
        </p>
      )}

      <section class="mb-4">
        <label class="block text-xs font-medium text-slate-700 mb-1">Save to</label>
        <select
          class="w-full rounded border border-slate-300 px-2 py-1 text-sm"
          value={s.saveTarget}
          onChange={(e) => onSelectTarget((e.currentTarget as HTMLSelectElement).value as SaveTarget)}
        >
          <option value="downloads">Downloads folder</option>
          <option value="folder">
            {folderName ? `Folder: ${folderName}` : 'Pick a folder…'}
          </option>
          <option value="clipboard">Copy to clipboard instead</option>
        </select>
        {s.saveTarget === 'folder' && folderName && (
          <button
            class="mt-1 text-xs text-slate-500 underline"
            onClick={() => void disconnectFolder()}
          >
            Disconnect folder
          </button>
        )}
      </section>

      <section class="mb-4">
        <label class="block text-xs font-medium text-slate-700 mb-1">Filename</label>
        <input
          type="text"
          class="w-full rounded border border-slate-300 px-2 py-1 text-sm font-mono"
          value={s.filenameTemplate}
          onInput={(e) => void update({ filenameTemplate: (e.currentTarget as HTMLInputElement).value })}
          spellcheck={false}
        />
        <p class="mt-1 text-xs text-slate-500 break-all">
          Preview: {resolveFilename(s.filenameTemplate, PREVIEW_POST)}
        </p>
        <p class="mt-1 text-xs text-slate-400">
          Tokens: {'{date}'}, {'{author}'}, {'{slug}'}, {'{post-id}'}
        </p>
      </section>

      <section class="mb-4">
        <span class="block text-xs font-medium text-slate-700 mb-1">Show save button</span>
        <label class="inline-flex items-center gap-1 mr-3 text-sm">
          <input
            type="radio"
            name="visibility"
            checked={s.buttonVisibility === 'hover'}
            onChange={() => void update({ buttonVisibility: 'hover' })}
          />
          On hover
        </label>
        <label class="inline-flex items-center gap-1 text-sm">
          <input
            type="radio"
            name="visibility"
            checked={s.buttonVisibility === 'always'}
            onChange={() => void update({ buttonVisibility: 'always' })}
          />
          Always visible
        </label>
      </section>

      <section class="mb-4">
        <label class="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={s.includeEngagement}
            onChange={(e) =>
              void update({ includeEngagement: (e.currentTarget as HTMLInputElement).checked })
            }
          />
          Include engagement metrics
        </label>
      </section>

      <hr class="my-3 border-slate-200" />

      <section class="text-xs text-slate-500">
        <p>
          Shortcut: <kbd class="font-mono">Cmd/Ctrl+Shift+S</kbd>
        </p>
        <button class="mt-1 underline" onClick={() => void openShortcuts()}>
          Change in browser settings
        </button>
      </section>
    </main>
  );
}
