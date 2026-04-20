import type { CapturedPost, Settings, SaveResult } from '@/lib/types';
import { formatMarkdown } from '@/lib/formatter';
import { resolveFilename } from '@/lib/filename';

function sanitizeSubfolder(raw: string): string {
  // Strip chars disallowed on Windows (keep "/" so nested subfolders are allowed),
  // trim leading/trailing separators and whitespace.
  return raw
    .replace(/[\\:*?"<>|]/g, '')
    .replace(/^[\s/]+|[\s/]+$/g, '');
}

function prefixWithSubfolder(name: string, subfolder: string): string {
  const clean = sanitizeSubfolder(subfolder);
  return clean ? `${clean}/${name}` : name;
}

export async function saveToDownloads(post: CapturedPost, settings: Settings): Promise<SaveResult> {
  const baseName = resolveFilename(settings.filenameTemplate, post);
  const filename = prefixWithSubfolder(baseName, settings.subfolder);
  const contents = formatMarkdown(post, { includeEngagement: settings.includeEngagement });
  try {
    const resp = await chrome.runtime.sendMessage({
      type: 'savetomd/download',
      filename,
      contents,
    });
    if (resp?.ok) return { ok: true, filename: resp.filename ?? filename, target: 'downloads' };
    return { ok: false, reason: 'write_failed', filename };
  } catch (err) {
    console.error('[SaveToMD] sendMessage to SW failed', err);
    return { ok: false, reason: 'write_failed', filename };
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
