import { h, icon, toast } from '../dom';
import {
  icWhatsAppApp,
  icSettingsApp,
  icAboutApp,
  icPhotos,
} from '../icons';
import type { ScreenName } from './phone';

export function createHomeScreen(onOpen: (name: ScreenName) => void): HTMLElement {
  const apps: { label: string; cls: string; svg: string; run: () => void }[] = [
    { label: 'WhatsApp', cls: 'icon-whatsapp', svg: icWhatsAppApp, run: () => onOpen('chat') },
    { label: 'Settings', cls: 'icon-settings', svg: icSettingsApp, run: () => onOpen('settings') },
    { label: 'About', cls: 'icon-about', svg: icAboutApp, run: () => onOpen('about') },
    { label: 'Photos', cls: 'icon-deco', svg: icPhotos, run: () => toast('Gallery arrives in a future phase.') },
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

  return h('div', { class: 'screen home', 'data-name': 'home' }, grid);
}