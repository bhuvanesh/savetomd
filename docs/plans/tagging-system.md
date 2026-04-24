# Tagging System Plan

## Goal

Add a tagging system to SaveToMD that stays frictionless at save-time and becomes genuinely useful as the library grows. Current state: files save to `{author}/{date}-{slug}.md` and frontmatter already emits `tags: []` (empty). The hook exists — we just need to fill it without slowing the one-click save flow.

## Guiding Principle

The default save path must remain **one click / one shortcut**. Tagging is additive, never blocking. Power users can opt into more control; casual users get useful tags for free.

---

## Layer 1 — Auto-capture (free, no UX cost)

Runs automatically on every save. No user interaction.

- **Hashtag extraction**: parse `#hashtags` from the post body, normalize (lowercase, strip `#`), deduplicate, and write into `tags:` frontmatter.
- **Signal tags** (deterministic, derived from existing `CapturedPost` fields):
  - `repost` — when `type === 'repost'`
  - `article` — when `type === 'article-preview'`
  - `has-media` — when `media` is non-empty
  - `long-read` — when `body.length > 1500`
- Signal tags are prefixed (e.g. `type/repost`, `media/image`) or kept flat — TBD, but keep them distinguishable from user tags.

**Why this alone is valuable**: covers the common case (LinkedIn posts already carry hashtags) with zero UX cost.

---

## Layer 2 — Post-save quick-tag (optional, dismissible)

Extends the existing success toast. Never blocks.

- After save, toast shows a small **"+ tag"** affordance.
- Clicking it reveals an inline chip row:
  - User's 5 most-used tags as clickable chips
  - A tiny input for new tags (Enter commits, Esc dismisses, comma/space separates)
- Writes back to:
  1. The saved file's frontmatter `tags:` (merged with auto-captured tags)
  2. A local tag index in `chrome.storage.local` (used for autocomplete + Library view)
- Toast still auto-dismisses (~4s) if ignored. Tags are additive — missing the window just means no manual tags, not a failed save.

**Keyboard path**: `Cmd/Ctrl+Shift+T` = save + immediately focus the tag input in the toast. One chord, still no modal.

---

## Layer 3 — Library view in the panel (retro tagging + search)

A second tab in the extension popup. This is where tagging becomes *pleasant* — curation happens on the user's own time, not mid-scroll on LinkedIn.

- Lists saved posts from the local index: author, snippet, tags, capture date.
- Search by tag, author, or free text.
- Bulk-select → apply/remove tags across multiple posts.
- Clicking a post opens it (or its folder) in the filesystem/Obsidian.

Requires the local index built by Layers 1 + 2.

---

## Storage

`chrome.storage.local` holds a lightweight index:

```
{
  [postId]: {
    path: string,            // relative path under Downloads
    author: string,
    capturedAt: string,      // ISO
    titleSnippet: string,    // first ~80 chars
    tags: string[]
  }
}
```

Plus a separate `tagFrequency: Record<string, number>` map for the "5 most-used" chips in the quick-tag UI.

Content itself is never duplicated in storage — only metadata. The markdown file remains the source of truth for tags (via frontmatter); the index is a denormalized cache for fast panel queries.

---

## Design Decisions (needs user input before implementing)

1. **Tags as folders?** Add a `{tag}` token to the filename template (uses first tag), or keep folders = author and tags purely as metadata?
   **Recommendation**: metadata only. Tags are many-to-one; folders can't be.

2. **Inferred tags beyond hashtags?** A keyword-dictionary pass (AI, hiring, design, career, etc.) is doable but noisy.
   **Recommendation**: skip for v1. Revisit if hashtag coverage turns out to be thin.

3. **Local index in `chrome.storage.local`**: confirm OK to store the metadata map described above.

4. **Scope for v1**: ship Layers 1 + 2 first? Defer Library view to v2?
   **Recommendation**: yes. Layers 1 + 2 alone solve the "tedious after a while" problem. Library view is the right follow-up once real data exists to browse.

---

## Rollout Order (recommended)

1. **v1**: Layer 1 (auto-capture hashtags + signal tags). Pure extractor change, no UI. Ships tag data immediately.
2. **v1.1**: Layer 2 (inline chip toast + local tag index + `Cmd+Shift+T` chord).
3. **v2**: Layer 3 (Library tab in panel: search, bulk tagging, browse).

---

## Files Likely Touched

- `src/extract/extractor.ts` — hashtag extraction from body.
- `src/lib/types.ts` — add `tags?: string[]` to `CapturedPost`; extend `Settings` if needed.
- `src/lib/formatter.ts` — populate `tags:` frontmatter from `post.tags` instead of hard-coded `[]`.
- `src/content/toast.ts` — extend with optional "+ tag" affordance.
- `src/background/index.ts` — maintain `chrome.storage.local` tag index on each successful save.
- `src/panel/App.tsx` — (v2) add Library tab.
- `tests/` — unit coverage for hashtag extraction, tag merge, and index updates.
