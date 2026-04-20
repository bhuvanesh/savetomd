export const BUTTON_CLASS = 'savetomd-btn';
export const WRAPPER_CLASS = 'savetomd-btn-wrapper';

const CSS = `
.${WRAPPER_CLASS} {
  display: inline-flex;
  align-items: center;
  /* Match LinkedIn's three-dots button height (40px) so our pill's visual
     center aligns with the control-menu icon regardless of whether the
     enclosing flex row is a short social-proof banner or a tall multi-line
     actor header. Using min-height (not align-self:center) avoids the pill
     drifting to the middle of a 100px-tall row in standalone posts. */
  min-height: 40px;
  margin-right: 6px;
  position: relative;
  z-index: 1;
}
.${BUTTON_CLASS} {
  all: unset;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 16px;
  font: 500 12px/1.4 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  color: rgba(0,0,0,0.75);
  background: rgba(0,0,0,0.04);
  cursor: pointer;
  transition: background 120ms ease, color 120ms ease, transform 120ms ease;
  user-select: none;
}
.${BUTTON_CLASS}:hover { background: rgba(0,0,0,0.08); color: rgba(0,0,0,0.9); }
.${BUTTON_CLASS}[data-state="ok"] { background: #e6f4ea; color: #137333; }
.${BUTTON_CLASS}[data-state="err"] { background: #fce8e6; color: #b3261e; }
.${BUTTON_CLASS}[data-state="busy"] { opacity: 0.6; pointer-events: none; }
.${BUTTON_CLASS} svg { width: 14px; height: 14px; }
[data-savetomd-hover="1"] .${WRAPPER_CLASS} { opacity: 0; transition: opacity 120ms ease; }
[data-savetomd-hover="1"]:hover .${WRAPPER_CLASS},
[data-savetomd-hover="1"]:focus-within .${WRAPPER_CLASS} { opacity: 1; }
@media (prefers-color-scheme: dark) {
  .${BUTTON_CLASS} { color: rgba(255,255,255,0.85); background: rgba(255,255,255,0.08); }
  .${BUTTON_CLASS}:hover { background: rgba(255,255,255,0.14); }
  .${BUTTON_CLASS}[data-state="ok"] { background: #0e3f1e; color: #8ed9a7; }
  .${BUTTON_CLASS}[data-state="err"] { background: #4a1c1a; color: #f2a9a3; }
}
`;

export function installStyles(): void {
  if (document.getElementById('savetomd-styles')) return;
  const style = document.createElement('style');
  style.id = 'savetomd-styles';
  style.textContent = CSS;
  document.documentElement.appendChild(style);
}
