export interface PostAuthor {
  name: string;
  url: string;
  headline?: string;
}

export interface PostMedia {
  type: 'image' | 'video' | 'document';
  url: string;
  alt?: string;
}

export interface PostEngagement {
  reactions: number;
  comments: number;
  reposts: number;
}

export interface CapturedPost {
  postId: string;
  url: string;
  author: PostAuthor;
  body: string;
  postedAt?: string;           // ISO if resolvable
  postedAtRaw?: string;        // original "2w", "3d", etc.
  capturedAt: string;          // ISO local
  type: 'post' | 'repost' | 'article-preview';
  repostedBy?: { name: string; url: string };
  engagement?: PostEngagement;
  media?: PostMedia[];
  captureFailed?: boolean;
}

export type SaveTarget = 'downloads' | 'folder' | 'clipboard';
export type ButtonVisibility = 'hover' | 'always';

export interface Settings {
  saveTarget: SaveTarget;
  filenameTemplate: string;         // e.g. "{date}-{author}-{slug}"
  buttonVisibility: ButtonVisibility;
  includeEngagement: boolean;
  folderHandleId?: string;          // key into idb-keyval
}

export const DEFAULT_SETTINGS: Settings = {
  saveTarget: 'downloads',
  filenameTemplate: '{date}-{author}-{slug}',
  buttonVisibility: 'hover',
  includeEngagement: true,
};

export type SaveResult =
  | { ok: true; filename: string; target: SaveTarget }
  | { ok: false; reason: 'extract_failed' | 'folder_revoked' | 'write_failed'; filename?: string };
