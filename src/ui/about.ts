import { h, icon } from '../dom';
import { icBack, icWhatsAppApp } from '../icons';

export function createAboutApp(onBack: () => void): HTMLElement {
  const backBtn = h('button', { class: 'head-btn', type: 'button', title: 'Back' }, icon(icBack));
  backBtn.addEventListener('click', onBack);
  const header = h('div', { class: 'app-header' }, backBtn, h('div', { class: 'head-title' }, 'About'));

  const body = h(
    'div',
    { class: 'about-body' },
    icon(icWhatsAppApp, 'about-logo icon-whatsapp'),
    h('h1', { class: 'about-name' }, 'FakeChat Studio'),
    h('div', { class: 'about-version' }, 'Version 0.4.4 — Phase 4'),
    h(
      'p',
      { class: 'about-desc' },
      'A phone mockup tool with a WhatsApp-style messaging simulation. Craft conversations and device details, then present them inside a realistic phone frame.',
    ),
    h(
      'div',
      { class: 'about-box' },
      h('div', { class: 'about-box-title' }, 'DISCLAIMER'),
      h('p', null, 'This is a simulation tool. Everything created with it is fictional. Please use it responsibly and ethically.'),
    ),
    h('div', { class: 'about-credits' }, 'Built with vanilla TypeScript + Vite. No frameworks, no tracking.'),
  );

  return h('div', { class: 'screen about', 'data-name': 'about' }, header, body);
}
