import { get, set, del } from 'idb-keyval';

const KEY = 'savetomd.folderHandle';

export async function storeHandle(handle: FileSystemDirectoryHandle): Promise<void> {
  await set(KEY, handle);
}

export async function readHandle(): Promise<FileSystemDirectoryHandle | null> {
  try {
    const h = await get<FileSystemDirectoryHandle>(KEY);
    console.info('[SaveToMD] readHandle →', h ? `handle (name="${h.name}")` : 'null');
    return h ?? null;
  } catch (err) {
    console.error('[SaveToMD] readHandle threw:', err);
    return null;
  }
}

export async function clearHandle(): Promise<void> {
  await del(KEY);
}

type PermMode = 'granted' | 'denied' | 'prompt';

interface HandleWithPerms extends FileSystemDirectoryHandle {
  queryPermission(options: { mode: 'read' | 'readwrite' }): Promise<PermMode>;
  requestPermission(options: { mode: 'read' | 'readwrite' }): Promise<PermMode>;
}

export async function verifyPermission(
  handle: FileSystemDirectoryHandle,
  interactive: boolean,
): Promise<boolean> {
  const h = handle as HandleWithPerms;
  const opts = { mode: 'readwrite' as const };
  try {
    const current = await h.queryPermission(opts);
    console.info('[SaveToMD] verifyPermission queryPermission →', current, '(interactive:', interactive, ')');
    if (current === 'granted') return true;
    if (!interactive) return false;
    const requested = await h.requestPermission(opts);
    console.info('[SaveToMD] verifyPermission requestPermission →', requested);
    return requested === 'granted';
  } catch (err) {
    console.error('[SaveToMD] verifyPermission threw:', err);
    return false;
  }
}

export async function writeFile(
  handle: FileSystemDirectoryHandle,
  filename: string,
  contents: string,
): Promise<string> {
  const finalName = await uniqueName(handle, filename);
  const file = await handle.getFileHandle(finalName, { create: true });
  const writable = await file.createWritable();
  await writable.write(contents);
  await writable.close();
  return finalName;
}

async function uniqueName(handle: FileSystemDirectoryHandle, desired: string): Promise<string> {
  const exists = async (n: string): Promise<boolean> => {
    try {
      await handle.getFileHandle(n, { create: false });
      return true;
    } catch {
      return false;
    }
  };
  if (!(await exists(desired))) return desired;
  const dot = desired.lastIndexOf('.');
  const base = dot > 0 ? desired.slice(0, dot) : desired;
  const ext = dot > 0 ? desired.slice(dot) : '';
  for (let i = 2; i < 100; i++) {
    const candidate = `${base}-${i}${ext}`;
    if (!(await exists(candidate))) return candidate;
  }
  return `${base}-${Date.now()}${ext}`;
}
