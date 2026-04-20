import { installStyles, BUTTON_CLASS } from './styles';
import { observePosts } from './observer';
import { createButton, mountButton } from './button';
import { flashState, setButtonState } from './toast';
import { extractPost } from '@/extract/extractor';
import { loadSettings, onSettingsChange } from '@/lib/settings';
import type { Settings } from '@/lib/types';
import { DEFAULT_SETTINGS } from '@/lib/types';
import { saveToDownloads, saveToClipboard, saveToFolder } from './save';

let currentSettings: Settings = DEFAULT_SETTINGS;

function applyVisibility(): void {
  const flag = currentSettings.buttonVisibility === 'hover' ? '1' : '0';
  for (const post of document.querySelectorAll('[data-savetomd-hover]')) {
    post.setAttribute('data-savetomd-hover', flag);
  }
}

async function main(): Promise<void> {
  performance.mark('savetomd-init-start');
  currentSettings = await loadSettings();
  onSettingsChange((s) => { currentSettings = s; applyVisibility(); });
  installStyles();
  observePosts((post) => {
    if (post.closest('.savetomd-ignored')) return;
    const button = createButton(async (btn) => {
      setButtonState(btn, 'busy');
      try {
        const captured = extractPost(post);
        const result = currentSettings.saveTarget === 'clipboard'
          ? await saveToClipboard(captured, currentSettings)
          : currentSettings.saveTarget === 'folder'
          ? await saveToFolder(captured, currentSettings)
          : await saveToDownloads(captured, currentSettings);

        if (result.ok && captured.captureFailed) {
          flashState(btn, 'err', 'Partial capture — URL only');
        } else {
          flashState(btn, result.ok ? 'ok' : 'err', result.ok ? undefined : 'Save failed');
        }
      } catch (err) {
        console.error('[SaveToMD] save failed', err);
        flashState(btn, 'err', 'Capture failed');
      }
    });
    post.setAttribute('data-savetomd-hover', currentSettings.buttonVisibility === 'hover' ? '1' : '0');
    mountButton(post, button);
  });
  performance.mark('savetomd-init-end');
  performance.measure('savetomd-init', 'savetomd-init-start', 'savetomd-init-end');
}

void main();

let hoveredPost: Element | null = null;

document.addEventListener('mouseover', (e) => {
  const target = e.target as Element | null;
  const post = target?.closest?.('[role="listitem"][componentkey^="expanded"], .feed-shared-update-v2[data-urn], .feed-shared-update-v2');
  if (post) hoveredPost = post;
});

document.addEventListener('mouseout', (e) => {
  const related = (e as MouseEvent).relatedTarget as Element | null;
  if (!related) { hoveredPost = null; return; }
  if (!related.closest?.('[role="listitem"][componentkey^="expanded"], .feed-shared-update-v2[data-urn], .feed-shared-update-v2')) {
    hoveredPost = null;
  }
});

function postAtViewportCenter(): Element | null {
  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight / 2;
  const el = document.elementFromPoint(centerX, centerY);
  return el?.closest(
    '[role="listitem"][componentkey^="expanded"], .feed-shared-update-v2[data-urn], .feed-shared-update-v2',
  ) ?? null;
}

chrome.runtime.onMessage.addListener((msg: { type?: string }) => {
  if (msg?.type !== 'savetomd/shortcut') return;
  const post = hoveredPost ?? postAtViewportCenter();
  if (!post) return;
  const btn = post.querySelector(`.${BUTTON_CLASS}`) as HTMLElement | null;
  if (btn) btn.click();
});
