import { installStyles } from './styles';
import { observePosts } from './observer';
import { createButton, mountButton } from './button';
import { flashState, setButtonState } from './toast';
import { extractPost } from '@/extract/extractor';
import { loadSettings, onSettingsChange } from '@/lib/settings';
import type { Settings } from '@/lib/types';
import { DEFAULT_SETTINGS } from '@/lib/types';

let currentSettings: Settings = DEFAULT_SETTINGS;

function applyVisibility(): void {
  const flag = currentSettings.buttonVisibility === 'hover' ? '1' : '0';
  for (const post of document.querySelectorAll('[data-savetomd-hover]')) {
    post.setAttribute('data-savetomd-hover', flag);
  }
}

async function main(): Promise<void> {
  currentSettings = await loadSettings();
  onSettingsChange((s) => { currentSettings = s; applyVisibility(); });
  installStyles();
  observePosts((post) => {
    if (post.closest('.savetomd-ignored')) return;
    const button = createButton((btn) => {
      setButtonState(btn, 'busy');
      try {
        const captured = extractPost(post);
        console.info('[SaveToMD] captured', captured);
        flashState(btn, 'ok', 'Saved (stub — wiring in Task 16)');
      } catch (err) {
        console.error('[SaveToMD] capture failed', err);
        flashState(btn, 'err', 'Capture failed');
      }
    });
    post.setAttribute('data-savetomd-hover', currentSettings.buttonVisibility === 'hover' ? '1' : '0');
    mountButton(post, button);
  });
}

void main();
