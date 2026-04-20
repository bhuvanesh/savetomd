import type { CapturedPost, Settings, SaveResult } from '@/lib/types';
import { formatMarkdown } from '@/lib/formatter';
import { resolveFilename } from '@/lib/filename';

export async function saveToDownloads(post: CapturedPost, settings: Settings): Promise<SaveResult> {
  const filename = resolveFilename(settings.filenameTemplate, post);
  const md = formatMarkdown(post, { includeEngagement: settings.includeEngagement });
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    return { ok: true, filename, target: 'downloads' };
  } catch (err) {
    console.error('[SaveToMD] downloads save failed', err);
    return { ok: false, reason: 'write_failed', filename };
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
}

export async function saveToClipboard(post: CapturedPost, settings: Settings): Promise<SaveResult> {
  const filename = resolveFilename(settings.filenameTemplate, post);
  const md = formatMarkdown(post, { includeEngagement: settings.includeEngagement });
  try {
    await navigator.clipboard.writeText(md);
    return { ok: true, filename, target: 'clipboard' };
  } catch (err) {
    console.error('[SaveToMD] clipboard failed', err);
    return { ok: false, reason: 'write_failed', filename };
  }
}

// Placeholder export — Task 17 will implement this and send via SW.
export async function saveToFolder(post: CapturedPost, settings: Settings): Promise<SaveResult> {
  // For Task 16, folder target falls through to Downloads. Task 17 replaces this.
  return saveToDownloads(post, settings);
}
