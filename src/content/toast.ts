export type ButtonState = 'idle' | 'busy' | 'ok' | 'err';

export function setButtonState(btn: HTMLElement, state: ButtonState, label?: string): void {
  if (state === 'idle') delete btn.dataset['state'];
  else btn.dataset['state'] = state;
  if (state === 'ok') btn.setAttribute('aria-label', label ?? 'Saved');
  else if (state === 'err') btn.setAttribute('aria-label', label ?? 'Failed');
  else btn.setAttribute('aria-label', 'Save as MD');
}

export function flashState(btn: HTMLElement, state: 'ok' | 'err', label?: string, ms = 1200): void {
  setButtonState(btn, state, label);
  window.setTimeout(() => setButtonState(btn, 'idle'), ms);
}
