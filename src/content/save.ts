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

export async function saveToFolder(post: CapturedPost, settings: Settings): Promise<SaveResult> {
  const filename = resolveFilename(settings.filenameTemplate, post);
  const contents = formatMarkdown(post, { includeEngagement: settings.includeEngagement });
  let resp: { ok: boolean; reason?: 'no_handle' | 'folder_revoked' | 'write_failed'; filename?: string };
  try {
    resp = await chrome.runtime.sendMessage({
      type: 'savetomd/write-to-folder',
      filename,
      contents,
    });
    console.info('[SaveToMD] content: SW responded', resp);
  } catch (err) {
    console.error('[SaveToMD] sendMessage to SW failed', err);
    resp = { ok: false, reason: 'write_failed' };
  }
  if (resp?.ok) return { ok: true, filename: resp.filename ?? filename, target: 'folder' };
  if (resp?.reason === 'no_handle' || resp?.reason === 'folder_revoked') {
    console.warn('[SaveToMD] content: falling back to Downloads, reason=', resp.reason);
    const fallback = await saveToDownloads(post, settings);
    return fallback.ok
      ? { ok: true, filename: fallback.filename, target: 'downloads' }
      : { ok: false, reason: 'folder_revoked', filename };
  }
  console.warn('[SaveToMD] content: unexpected response, returning write_failed');
  return { ok: false, reason: 'write_failed', filename };
}
