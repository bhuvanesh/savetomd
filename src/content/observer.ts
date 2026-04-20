import { SELECTORS } from '@/extract/selectors';

export function observePosts(onPost: (el: Element) => void): () => void {
  const seen = new WeakSet<Element>();
  function scan(root: ParentNode): void {
    // Check the root itself if it's an Element matching a post selector.
    if (root instanceof Element) {
      for (const sel of SELECTORS.post) {
        try {
          if (root.matches(sel) && !seen.has(root)) {
            seen.add(root);
            onPost(root);
            break;
          }
        } catch { /* skip */ }
      }
    }
    for (const sel of SELECTORS.post) {
      let list: NodeListOf<Element>;
      try { list = root.querySelectorAll(sel); } catch { continue; }
      for (const el of list) {
        if (!seen.has(el)) {
          seen.add(el);
          onPost(el);
        }
      }
    }
  }
  scan(document);
  const obs = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node instanceof Element) scan(node);
      }
    }
  });
  obs.observe(document.body, { childList: true, subtree: true });
  return () => obs.disconnect();
}
