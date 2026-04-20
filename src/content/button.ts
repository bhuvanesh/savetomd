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
// - 'prepend': insert button as the first child of the target element.
// - 'after':   insert button as a sibling immediately after the target.
//
// The control-menu target is tried first on classic-design posts because it is
// LinkedIn's reserved top-right slot (next to the three-dots menu). Inserting at
// the end of the actor flex row is unreliable on narrow columns (e.g. the activity
// feed tab), where the meta div's flex-grow pushes the button into the space
// claimed by the absolutely-positioned control menu — clipping it from view.
const INSERT_TARGETS: { selector: string; mode: 'prepend' | 'after' }[] = [
  // Classic design: top-right control-menu slot, next to the three-dots button.
  { selector: '.feed-shared-control-menu', mode: 'prepend' },
  // Classic design actor header area (fallback for layouts without the control menu).
  { selector: '.feed-shared-actor .feed-shared-actor__meta', mode: 'after' },
  { selector: '.update-components-actor__meta', mode: 'after' },
  { selector: '.update-components-actor__container', mode: 'after' },
  { selector: '.feed-shared-actor', mode: 'after' },
  // New design actor row — sibling of the actor anchor.
  { selector: "a[componentkey^='auto-component-'][href*='/in/']", mode: 'after' },
  { selector: "a[componentkey^='auto-component-'][href*='/company/']", mode: 'after' },
  // Single-post page (classic) — header area.
  { selector: '.update-components-header__left-container', mode: 'after' },
  { selector: '.update-v2-social-activity__actor', mode: 'after' },
];

export function mountButton(post: Element, button: HTMLElement): boolean {
  if (post.querySelector(`.${WRAPPER_CLASS}`)) return false;
  for (const { selector, mode } of INSERT_TARGETS) {
    let target: Element | null;
    try { target = post.querySelector(selector); } catch { continue; }
    if (!target) continue;
    if (mode === 'prepend') {
      target.insertBefore(button, target.firstChild);
      return true;
    }
    if (target.parentElement) {
      target.parentElement.insertBefore(button, target.nextSibling);
      return true;
    }
  }
  post.insertBefore(button, post.firstChild);
  return true;
}
