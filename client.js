/**
 * sidebar-icon-grid — Client half.
 *
 * Plan 2: the expanded left sidebar's global panel list becomes an icon-only
 * grid whose column count follows the sidebar width. Panel titles move to
 * portal tooltips (hover + keyboard focus), pending counts sit on the icon's
 * top-right corner, and the unpin control becomes a small corner badge.
 * The collapsed rail and every other sidebar region are untouched.
 */

window.__ModuleLoader__.load({
  id: '@fly206/sidebar-icon-grid',
  factory() {
    const STYLE_ID = 'sidebar-icon-grid-style';
    const TIP_CLASS = 'sidebar-icon-grid-tip';

    const CSS = `
/* ---- expanded sidebar only: collapsed rail keeps its own layout ---- */
[data-sidebar-scrollport] > nav {
  display: grid !important;
  grid-template-columns: repeat(auto-fill, minmax(36px, 1fr));
  gap: 6px !important;
  margin-bottom: 8px;
}

[data-sidebar-scrollport] > nav > * {
  position: relative;
  min-width: 0;
  height: 36px;
  border-inline: 0 !important;
  border-radius: var(--dsw-radius-md);
}

[data-sidebar-scrollport] > nav > * > button:first-of-type {
  position: relative;
  width: 100% !important;
  height: 36px !important;
  min-height: 36px !important;
  margin: 0 !important;
  padding: 0 !important;
  justify-content: center !important;
  border-inline: 0 !important;
  border-radius: var(--dsw-radius-md);
}

/* Hide the text label: the button keeps its aria-label for tooltips/AT. */
[data-sidebar-scrollport] > nav > * > button:first-of-type > span:nth-of-type(2) {
  display: none !important;
}

/* Expanded icons use the collapsed rail's 18px glyph size. */
[data-sidebar-scrollport] > nav > * > button:first-of-type > span:first-of-type svg {
  width: 18px;
  height: 18px;
}

/* Trailing status (e.g. review count) becomes a top-right corner badge. */
[data-sidebar-scrollport] > nav > * > button:first-of-type > span:nth-of-type(3) {
  position: absolute !important;
  top: -3px;
  right: -3px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 0 !important;
  margin: 0 !important;
  opacity: 1 !important;
  pointer-events: none;
}

[data-sidebar-scrollport] > nav > * > button:first-of-type > span:nth-of-type(3) > span[data-wide] {
  display: inline-block;
  min-width: 14px;
  padding: 0 3px;
  border-radius: 999px;
  background: var(--dsw-alias-state-business-primary);
  color: var(--dsw-alias-label-primary-foreground);
  font-size: 10px;
  line-height: 14px;
  text-align: center;
}

/* The unpin control becomes a small bottom-right corner badge on hover/focus. */
[data-sidebar-scrollport] > nav > * > button:nth-of-type(2) {
  width: 18px !important;
  height: 18px !important;
  top: auto !important;
  right: -1px !important;
  bottom: -1px !important;
  border-radius: 999px !important;
  background: var(--dsw-alias-bg-base) !important;
  color: var(--dsw-alias-label-secondary) !important;
  box-shadow: 0 0 0 1px var(--dsw-alias-border-l3) !important;
  z-index: 3;
}

[data-sidebar-scrollport] > nav > * > button:nth-of-type(2) svg {
  width: 11px;
  height: 11px;
}

/* Active panel gets a small accent dot, since the cell is only icon-sized. */
[data-sidebar-scrollport] > nav > *:has(> button[aria-current='page'])::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 1px;
  width: 4px;
  height: 4px;
  margin-left: -2px;
  border-radius: 50%;
  background: var(--dsw-alias-state-business-primary);
  pointer-events: none;
}

/* ---- portal tooltip (mirrors the host Tooltip bubble) ---- */
.${TIP_CLASS} {
  position: fixed;
  z-index: 1100;
  display: none;
  align-items: center;
  width: max-content;
  max-width: min(50vw, calc(100vw - 24px));
  box-sizing: border-box;
  padding: 3px 7px;
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-tooltip-bg);
  color: var(--dsw-alias-tooltip-label);
  font-size: 13px;
  line-height: 20px;
  white-space: pre-line;
  overflow-wrap: break-word;
  pointer-events: none;
  animation: sidebar-icon-grid-tip-in 150ms var(--ds-ease-in-out);
}

@keyframes sidebar-icon-grid-tip-in {
  from { opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .${TIP_CLASS} { animation: none; }
}
`;

    function installStyle() {
      if (document.getElementById(STYLE_ID) !== null) return () => {};
      const style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = CSS;
      document.head.appendChild(style);
      return () => {
        document.getElementById(STYLE_ID)?.remove();
      };
    }

    /**
     * The panel row's own Tooltip is disabled while the sidebar is wide, so an
     * icon-only grid needs its own bubble. It is portaled to body to escape the
     * scroll container, positioned next to the icon with viewport flipping,
     * and reads the live aria-label so locale and panel changes follow.
     */
    function installTooltip() {
      const tip = document.createElement('div');
      tip.className = TIP_CLASS;
      tip.setAttribute('role', 'tooltip');
      document.body.appendChild(tip);

      let anchor = null;
      let showTimer = 0;
      const HOVER_DELAY_MS = 400;
      const GAP = 10;
      const MARGIN = 8;

      function clearTimer() {
        if (showTimer !== 0) {
          window.clearTimeout(showTimer);
          showTimer = 0;
        }
      }

      function panelButton(target) {
        if (!(target instanceof Element)) return null;
        const button = target.closest('button[aria-label]');
        if (button === null) return null;
        const entry = button.parentElement;
        if (entry === null) return null;
        const nav = entry.parentElement;
        if (nav === null || nav.tagName !== 'NAV') return null;
        if (nav.parentElement === null || !nav.parentElement.hasAttribute('data-sidebar-scrollport')) return null;
        // Only the panel row button, never the corner unpin button.
        if (entry.querySelector('button') !== button) return null;
        return button;
      }

      function place(button) {
        const rect = button.getBoundingClientRect();
        const width = tip.offsetWidth;
        const height = tip.offsetHeight;
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        let side = 'right';
        if (rect.right + GAP + width > viewportWidth - MARGIN) side = 'left';
        if (side === 'left' && rect.left - GAP - width < MARGIN) {
          side = rect.bottom + GAP + height <= viewportHeight - MARGIN ? 'bottom' : 'top';
        }
        let left;
        let top;
        if (side === 'right') {
          left = rect.right + GAP;
          top = rect.top + rect.height / 2 - height / 2;
        } else if (side === 'left') {
          left = rect.left - GAP - width;
          top = rect.top + rect.height / 2 - height / 2;
        } else if (side === 'bottom') {
          left = rect.left + rect.width / 2 - width / 2;
          top = rect.bottom + GAP;
        } else {
          left = rect.left + rect.width / 2 - width / 2;
          top = rect.top - GAP - height;
        }
        left = Math.max(MARGIN, Math.min(left, viewportWidth - MARGIN - width));
        top = Math.max(MARGIN, Math.min(top, viewportHeight - MARGIN - height));
        tip.dataset.side = side;
        tip.style.left = `${left}px`;
        tip.style.top = `${top}px`;
        tip.style.visibility = 'visible';
      }

      function show(button) {
        const label = button.getAttribute('aria-label');
        if (label === null || label === '') return;
        clearTimer();
        anchor = button;
        tip.textContent = label;
        tip.style.display = 'inline-flex';
        tip.style.visibility = 'hidden';
        place(button);
      }

      function hide() {
        clearTimer();
        anchor = null;
        tip.style.display = 'none';
        tip.style.visibility = 'hidden';
      }

      function schedule(button, delay) {
        clearTimer();
        if (anchor === button && tip.style.display !== 'none') return;
        if (delay <= 0) {
          show(button);
          return;
        }
        showTimer = window.setTimeout(() => {
          showTimer = 0;
          show(button);
        }, delay);
      }

      function onPointerOver(event) {
        const button = panelButton(event.target);
        if (button === null) return;
        if (event.relatedTarget instanceof Node && button.contains(event.relatedTarget)) return;
        schedule(button, HOVER_DELAY_MS);
      }

      function onPointerOut(event) {
        const button = panelButton(event.target);
        if (button === null) return;
        if (event.relatedTarget instanceof Node && button.contains(event.relatedTarget)) return;
        if (anchor === button || showTimer !== 0) hide();
      }

      function onFocusIn(event) {
        const button = panelButton(event.target);
        if (button === null) return;
        if (!button.matches(':focus-visible')) return;
        schedule(button, 0);
      }

      function onFocusOut(event) {
        const button = panelButton(event.target);
        if (button === null) return;
        if (anchor === button) hide();
      }

      function onKeyDown(event) {
        if (event.key === 'Escape') hide();
      }

      function onScroll() { hide(); }
      function onResize() { hide(); }
      function onPointerDown() { hide(); }

      document.addEventListener('pointerover', onPointerOver, true);
      document.addEventListener('pointerout', onPointerOut, true);
      document.addEventListener('focusin', onFocusIn, true);
      document.addEventListener('focusout', onFocusOut, true);
      document.addEventListener('keydown', onKeyDown, true);
      document.addEventListener('pointerdown', onPointerDown, true);
      window.addEventListener('scroll', onScroll, true);
      window.addEventListener('resize', onResize, true);

      return () => {
        hide();
        clearTimer();
        document.removeEventListener('pointerover', onPointerOver, true);
        document.removeEventListener('pointerout', onPointerOut, true);
        document.removeEventListener('focusin', onFocusIn, true);
        document.removeEventListener('focusout', onFocusOut, true);
        document.removeEventListener('keydown', onKeyDown, true);
        document.removeEventListener('pointerdown', onPointerDown, true);
        window.removeEventListener('scroll', onScroll, true);
        window.removeEventListener('resize', onResize, true);
        tip.remove();
      };
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.effect(() => installStyle(), 'sidebar-icon-grid stylesheet');
        ctx.effect(() => installTooltip(), 'sidebar-icon-grid tooltip');
      },
    };
  },
});
