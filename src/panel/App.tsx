import { useEffect, useState } from 'preact/hooks';
import { loadSettings, saveSettings } from '@/lib/settings';
import type { Settings, SaveTarget, CapturedPost } from '@/lib/types';
import { DEFAULT_SETTINGS } from '@/lib/types';
import { resolveFilename } from '@/lib/filename';

const PREVIEW_POST: CapturedPost = {
  postId: 'urn:li:activity:7123456789',
  url: 'https://www.linkedin.com/posts/paulgraham_activity-7123456789',
  author: { name: 'Paul Graham', url: '' },
  body: 'The best startup ideas seem like bad ideas at first.',
  capturedAt: new Date().toISOString(),
  type: 'post',
};

function cleanSubfolderForPreview(raw: string): string {
  return raw.replace(/[\\:*?"<>|]/g, '').replace(/^[\s/]+|[\s/]+$/g, '');
}

export function App() {
  const [s, setS] = useState<Settings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const settings = await loadSettings();
      setS(settings);
      setLoaded(true);
    })();
  }, []);

  async function update(patch: Partial<Settings>): Promise<void> {
    const next = await saveSettings(patch);
    setS(next);
  }

  async function openShortcuts(): Promise<void> {
    try {
      await chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
    } catch { /* ignore */ }
  }

  if (!loaded) {
    return <main class="w-80 p-4 text-sm text-slate-900 bg-white">Loading…</main>;
  }

  const baseName = resolveFilename(s.filenameTemplate, PREVIEW_POST);
  const cleanSub = cleanSubfolderForPreview(s.subfolder);
  const previewPath = cleanSub ? `${cleanSub}/${baseName}` : baseName;

  return (
    <main class="w-80 p-4 text-sm text-slate-900 bg-white">
      <h1 class="font-semibold text-base mb-3">SaveToMD</h1>

      <section class="mb-4">
        <label class="block text-xs font-medium text-slate-700 mb-1">Save to</label>
        <select
          class="w-full rounded border border-slate-300 px-2 py-1 text-sm"
          value={s.saveTarget}
          onChange={(e) =>
            void update({ saveTarget: (e.currentTarget as HTMLSelectElement).value as SaveTarget })
          }
        >
          <option value="downloads">Downloads folder</option>
          <option value="clipboard">Copy to clipboard instead</option>
        </select>
      </section>

      {s.saveTarget === 'downloads' && (
        <section class="mb-4">
          <label class="block text-xs font-medium text-slate-700 mb-1">Subfolder</label>
          <input
            type="text"
            class="w-full rounded border border-slate-300 px-2 py-1 text-sm font-mono"
            value={s.subfolder}
            placeholder="SaveToMD"
            onInput={(e) =>
              void update({ subfolder: (e.currentTarget as HTMLInputElement).value })
            }
            spellcheck={false}
          />
          <p class="mt-1 text-xs text-slate-500">
            Relative to your Downloads folder. Leave empty to save directly in Downloads.
          </p>
        </section>
      )}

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
          Preview: {s.saveTarget === 'downloads' ? previewPath : baseName}
        </p>
        <p class="mt-1 text-xs text-slate-400">
          Tokens: {'{date}'}, {'{author}'}, {'{slug}'}, {'{post-id}'}. Use <code class="font-mono">/</code> to nest into subfolders.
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
