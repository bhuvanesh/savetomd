import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SELECTORS } from '@/extract/selectors';
import { mountButton, createButton } from '@/content/button';
import { WRAPPER_CLASS } from '@/content/styles';

function loadDoc(name: string): Document {
  const html = readFileSync(resolve(__dirname, 'fixtures', name), 'utf8');
  return new DOMParser().parseFromString(html, 'text/html');
}

function findPostRoot(doc: Document): Element | null {
  for (const sel of SELECTORS.post) {
    const el = doc.querySelector(sel);
    if (el) return el;
  }
  return null;
}

describe('mountButton — activity feed post (classic design)', () => {
  it('post root selector matches the activity feed post', () => {
    const root = findPostRoot(loadDoc('post-activity-feed.html'));
    expect(root).not.toBeNull();
    expect(root!.getAttribute('data-urn')).toMatch(/^urn:li:activity:\d+$/);
  });

  it('mountButton inserts the save button into the actor row', () => {
    const root = findPostRoot(loadDoc('post-activity-feed.html'));
    expect(root).not.toBeNull();
    const btn = createButton(() => { /* noop */ });
    const ok = mountButton(root!, btn);
    expect(ok).toBe(true);
    expect(root!.querySelector(`.${WRAPPER_CLASS}`)).not.toBeNull();
  });

  it('prepends the button into .feed-shared-control-menu (classic design)', () => {
    // Regression: on narrow columns (activity-feed tab), inserting the button at
    // the end of the actor flex row caused it to overlap the absolute-positioned
    // control menu and render invisibly. Landing it inside the reserved control
    // menu slot guarantees a visible position across viewport widths.
    const root = findPostRoot(loadDoc('post-activity-feed.html'));
    const btn = createButton(() => { /* noop */ });
    mountButton(root!, btn);
    const controlMenu = root!.querySelector('.feed-shared-control-menu');
    expect(controlMenu).not.toBeNull();
    // Must be the first child so it appears to the LEFT of the three-dots dropdown.
    const first = controlMenu!.firstElementChild;
    expect(first?.classList.contains(WRAPPER_CLASS)).toBe(true);
  });
});
