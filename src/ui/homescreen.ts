import { getState } from '../store';
import { h, icon } from '../dom';
import {
  icWhatsAppApp,
  icSettingsApp,
  icAboutApp,
  icPhotos,
  icContactsApp,
} from '../icons';
import type { ScreenName } from './phone';

export interface HomeHandle {
  el: HTMLElement;
  update: () => void;
}

export function createHomeScreen(onOpen: (name: ScreenName) => void): HomeHandle {
  const apps: { label: string; cls: string; svg: string; run: () => void }[] = [
    { label: 'WhatsApp', cls: 'icon-whatsapp', svg: icWhatsAppApp, run: () => onOpen('chats') },
    { label: 'Contacts', cls: 'icon-contacts', svg: icContactsApp, run: () => onOpen('contacts') },
    { label: 'Settings', cls: 'icon-settings', svg: icSettingsApp, run: () => onOpen('settings') },
    { label: 'About', cls: 'icon-about', svg: icAboutApp, run: () => onOpen('about') },
    { label: 'Photos', cls: 'icon-deco', svg: icPhotos, run: () => onOpen('gallery') },
  ];

  const grid = h('div', { class: 'app-grid' });
  for (const a of apps) {
    const btn = h(
      'button',
      { class: 'app', type: 'button' },
      icon(a.svg, `app-icon ${a.cls}`),
      h('span', { class: 'app-label' }, a.label),
    );
    btn.addEventListener('click', a.run);
    grid.append(btn);
  }

  const el = h('div', { class: 'screen home', 'data-name': 'home' }, grid);

  function update(): void {
    const { wallpaper } = getState();
    if (wallpaper) {
      el.style.backgroundImage = `linear-gradient(rgba(8,12,16,0.22), rgba(8,12,16,0.34)), url("${wallpaper}")`;
    } else {
      el.style.backgroundImage = '';
    }
  }
  update();

  return { el, update };
}
