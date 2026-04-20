export function detectRepost(root: Element): { reposter?: { name: string; url: string } } | null {
  // New-design signal: a <p> inside the actor header whose trimmed text ends with "reposted this".
  // Must NOT match "commented on this" / "reacted to this" / "follows this".
  const ps = root.querySelectorAll('p');
  for (const p of ps) {
    const text = (p.textContent ?? '').trim();
    if (/reposted this$/i.test(text) && !/commented on this$/i.test(text)) {
      const a = p.querySelector('a[href]') as HTMLAnchorElement | null;
      const nameEl = p.querySelector('strong') ?? a;
      const name = (nameEl?.textContent ?? '').trim();
      const href = a?.getAttribute('href') ?? '';
      const url = href ? href.split('?')[0]! : '';
      if (name) return { reposter: { name, url } };
    }
  }
  // Classic-design: a `.update-components-mini-update-v2` wrapper containing nested `.update-components-actor`.
  // In classic, the OUTER actor is the reposter and INNER is the original. We don't have a classic repost fixture to test.
  // Leave this for a future iteration.
  return null;
}
