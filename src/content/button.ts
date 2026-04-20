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

// Selectors for where to mount the button inside a post card — tried in order.
// These target the author/header area across both the new and classic designs.
const INSERT_TARGET_SELECTORS = [
  // Classic design actor meta area
  '.feed-shared-actor .feed-shared-actor__meta',
  '.update-components-actor__meta',
  '.update-components-actor__container',
  '.feed-shared-actor',
  // New design actor row — look for the parent of the actor anchor
  "a[componentkey^='auto-component-'][href*='/in/']",
  "a[componentkey^='auto-component-'][href*='/company/']",
  // Single-post page (classic) — header area
  '.update-components-header__left-container',
  '.update-v2-social-activity__actor',
];

export function mountButton(post: Element, button: HTMLElement): boolean {
  if (post.querySelector(`.${WRAPPER_CLASS}`)) return false;
  for (const sel of INSERT_TARGET_SELECTORS) {
    let target: Element | null;
    try { target = post.querySelector(sel); } catch { continue; }
    if (target?.parentElement) {
      target.parentElement.insertBefore(button, target.nextSibling);
      return true;
    }
  }
  post.insertBefore(button, post.firstChild);
  return true;
}
