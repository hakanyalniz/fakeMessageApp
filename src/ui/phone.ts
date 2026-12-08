import { h } from '../dom';
import { createStatusBar } from './statusbar';
import type { StatusBar } from './statusbar';

export type ScreenName =
  | 'home'
  | 'chats'
  | 'chat'
  | 'contacts'
  | 'contact-edit'
  | 'settings'
  | 'about'
  | 'profile'
  | 'gallery';

export interface Phone {
  el: HTMLElement;
  screenEl: HTMLElement;
  screensEl: HTMLElement;
  statusBar: StatusBar;
  indicator: HTMLElement;
  sideBtn: HTMLElement;
  setScreen(name: ScreenName): void;
  getScreen(): ScreenName;
}

export function createPhone(): Phone {
  let ox = 0;
  let oy = 0;
  let current: ScreenName = 'home';

  const statusBar = createStatusBar();
  const screensEl = h('div', { class: 'screens' });
  const camera = h('div', { class: 'camera' });
  const indicator = h('div', { class: 'home-indicator', title: 'Go home' });
  const screenEl = h('div', { class: 'phone-screen', 'data-screen': 'home' });
  screenEl.append(statusBar.el, screensEl, camera, indicator);
  // The screen itself must never scroll (inner lists carry their own scrollers):
  // a stray scroll-into-view would shift the absolute sheet roots upward and
  // expose closed sheets in the gap beneath the open one.
  screenEl.addEventListener('scroll', () => {
    screenEl.scrollTop = 0;
  });
  const sideBtn = h('button', { class: 'phone-side-btn', type: 'button', title: 'Save this screen as PNG' });
  const el = h('div', { class: 'phone' }, screenEl, sideBtn);

  function apply(): void {
    el.style.transform = `translate(calc(-50% + ${ox}px), calc(-50% + ${oy}px))`;
  }

  statusBar.el.addEventListener('pointerdown', (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const startX = e.clientX - ox;
    const startY = e.clientY - oy;
    statusBar.el.classList.add('dragging');
    statusBar.el.setPointerCapture(e.pointerId);

    const move = (ev: PointerEvent): void => {
      ox = ev.clientX - startX;
      oy = ev.clientY - startY;
      apply();
    };
    const stop = (): void => {
      statusBar.el.classList.remove('dragging');
      statusBar.el.removeEventListener('pointermove', move);
      statusBar.el.removeEventListener('pointerup', stop);
      statusBar.el.removeEventListener('pointercancel', stop);
    };
    statusBar.el.addEventListener('pointermove', move);
    statusBar.el.addEventListener('pointerup', stop);
    statusBar.el.addEventListener('pointercancel', stop);
    e.preventDefault();
  });

  function setScreen(name: ScreenName): void {
    current = name;
    screenEl.dataset.screen = name;
    for (const s of screensEl.querySelectorAll<HTMLElement>('.screen')) {
      s.classList.toggle('active', s.dataset.name === name);
    }
  }

  return {
    el,
    screenEl,
    screensEl,
    statusBar,
    indicator,
    sideBtn,
    setScreen,
    getScreen: () => current,
  };
}
