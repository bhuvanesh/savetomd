import { BUTTON_CLASS, WRAPPER_CLASS } from './styles';

const SVG_ICON =
  '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 3h7l3 3v7a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" stroke="currentColor" stroke-width="1.2"/><path d="M6 8l2 2 3-3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function createButton(onClick: (btn: HTMLElement) => void): HTMLElement {
  const wrapper = document.createElement('span');
  wrapper.className = WRAPPER_CLASS;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = BUTTON_CLASS;
  btn.setAttribute('aria-label', 'Save as MD');
  btn.innerHTML = `${SVG_ICON}<span>Save as MD</span>`;
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    onClick(btn);
  });
  wrapper.appendChild(btn);
  return wrapper;
}

// Mount strategies, tried in order. The first matching target wins.
// - 'before':  insert button as a sibling immediately before the target.
// - 'after':   insert button as a sibling immediately after the target.
//
// The primary target is the post-level three-dots "Open control menu" button.
// It is present in both classic and new designs, always sits at the top-right
// of the post header, and has dedicated layout space. Inserting our button
// immediately before it lands us in LinkedIn's native controls slot, which:
//   - gives consistent visual placement across classic and new designs,
//   - avoids flex-layout conflicts inside the actor row (where meta's
//     flex-grow could push the button off narrow columns like the profile
//     activity tab), and
//   - keeps the button visible regardless of author headline length.
// The remaining entries are fallbacks for post variants without a control menu.
const INSERT_TARGETS: { selector: string; mode: 'before' | 'after' }[] = [
  // Primary: left of the three-dots control menu button (both designs).
  { selector: 'button[aria-label^="Open control menu for post"]', mode: 'before' },
  // Fallback — classic design actor header area.
  { selector: '.feed-shared-actor .feed-shared-actor__meta', mode: 'after' },
  { selector: '.update-components-actor__meta', mode: 'after' },
  { selector: '.update-components-actor__container', mode: 'after' },
  { selector: '.feed-shared-actor', mode: 'after' },
  // Fallback — new design actor row, sibling of the actor anchor.
  { selector: "a[componentkey^='auto-component-'][href*='/in/']", mode: 'after' },
  { selector: "a[componentkey^='auto-component-'][href*='/company/']", mode: 'after' },
  // Fallback — single-post page (classic) header area.
  { selector: '.update-components-header__left-container', mode: 'after' },
  { selector: '.update-v2-social-activity__actor', mode: 'after' },
];

export function mountButton(post: Element, button: HTMLElement): boolean {
  if (post.querySelector(`.${WRAPPER_CLASS}`)) return false;
  for (const { selector, mode } of INSERT_TARGETS) {
    let target: Element | null;
    try { target = post.querySelector(selector); } catch { continue; }
    if (!target?.parentElement) continue;
    const anchor = mode === 'before' ? target : target.nextSibling;
    target.parentElement.insertBefore(button, anchor);
    return true;
  }
  post.insertBefore(button, post.firstChild);
  return true;
}
