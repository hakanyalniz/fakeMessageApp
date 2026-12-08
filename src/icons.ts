const svg = (body: string, vb = '0 0 24 24') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" fill="none">${body}</svg>`;

// --- UI icons ---

export const icBack = svg(
  '<path d="M15 4.5 7.5 12 15 19.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
);

export const icSend =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2 21l21-9L2 3v7l15 2-15 2v7z" fill="currentColor"/></svg>';

export const icPencil = svg(
  '<path d="M4 20h4.2L20 8.2 15.8 4 4 15.8V20z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M13.6 6.2l4.2 4.2" stroke="currentColor" stroke-width="1.9"/>',
);

export const icPlus = svg(
  '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
);

export const icCog = svg(
  '<path d="M19.14 12.94a7.07 7.07 0 0 0 0-1.88l2.11-1.65a.5.5 0 0 0 .12-.64l-2-3.46a.5.5 0 0 0-.61-.22l-2.49 1a7.3 7.3 0 0 0-1.62-.94l-.38-2.65A.5.5 0 0 0 13.77 2h-4a.5.5 0 0 0-.5.42l-.38 2.65c-.58.24-1.13.55-1.62.94l-2.49-1a.5.5 0 0 0-.61.22l-2 3.46a.5.5 0 0 0 .12.64l2.11 1.65a7.07 7.07 0 0 0 0 1.88l-2.11 1.65a.5.5 0 0 0-.12.64l2 3.46c.14.24.42.34.61.22l2.49-1c.49.39 1.04.7 1.62.94l.38 2.65a.5.5 0 0 0 .5.42h4a.5.5 0 0 0 .5-.42l.38-2.65c.58-.24 1.13-.55 1.62-.94l2.49 1c.24.1.5 0 .61-.22l2-3.46a.5.5 0 0 0-.12-.64l-2.11-1.65z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
    '<circle cx="11.77" cy="12" r="3.1" stroke="currentColor" stroke-width="1.7"/>',
);

export const icTrash = svg(
  '<path d="M4.5 6.8h15M9.6 6.8V5c0-.7.6-1.3 1.3-1.3h2.2c.7 0 1.3.6 1.3 1.3v1.8M6.8 6.8l.8 12c.06 1 .9 1.7 1.9 1.7h5c1 0 1.84-.7 1.9-1.7l.8-12" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
);

export const icTyping = svg(
  '<path d="M12 4.5c-4.7 0-8.5 3.2-8.5 7.2 0 2.2 1.2 4.2 3.1 5.6-.2 1.2-.8 2.4-1.7 3.4 1.5-.2 2.9-.7 4.1-1.4.9.2 1.9.4 3 .4 4.7 0 8.5-3.2 8.5-7.2S16.7 4.5 12 4.5z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="none"/>' +
    '<circle cx="8.6" cy="11.7" r="1.1" fill="currentColor"/><circle cx="12" cy="11.7" r="1.1" fill="currentColor"/><circle cx="15.4" cy="11.7" r="1.1" fill="currentColor"/>',
);

export const icTick1 = svg(
  '<path d="M5 12.5l4.5 4.5L19 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
);

export const icTick2 = svg(
  '<path d="M2.2 12.8l4.3 4.3L16 7.6" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.9 17.1l1.5 1.5L21.8 8.2" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
);

export const icSignal = svg(
  '<rect x="2.5" y="15.5" width="3.4" height="5.5" rx="1.1" fill="currentColor"/>' +
    '<rect x="8" y="12" width="3.4" height="9" rx="1.1" fill="currentColor"/>' +
    '<rect x="13.5" y="8.5" width="3.4" height="12.5" rx="1.1" fill="currentColor"/>' +
    '<rect x="19" y="5" width="3.4" height="16" rx="1.1" fill="currentColor" opacity="0.45"/>',
);

export const icWifi = svg(
  '<path d="M2.3 8.8a15 15 0 0 1 19.4 0M5.5 12.4a10 10 0 0 1 13 0M8.8 15.9a5 5 0 0 1 6.4 0" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="19.2" r="1.5" fill="currentColor"/>',
);

export function batterySvg(pct: number, charging: boolean): string {
  const clamped = Math.min(100, Math.max(0, pct));
  const w = Math.max(1.5, Math.round((17.5 * clamped) / 100));
  const fill = charging ? '#3ddc68' : clamped <= 15 ? '#ff453a' : 'currentColor';
  const bolt = charging
    ? '<path d="M14.4 2.8 10 8.6h2.7l-1.2 3.8 4.5-6h-2.8z" fill="#0b3d1c"/>'
    : '';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 14">` +
    `<rect x="1" y="1" width="23" height="12" rx="3.2" stroke="currentColor" stroke-width="1.4" fill="none" opacity="0.85"/>` +
    `<rect x="2.6" y="2.6" width="${w}" height="8.8" rx="1.8" fill="${fill}"/>` +
    `<rect x="25" y="4.6" width="2.2" height="4.8" rx="1.1" fill="currentColor" opacity="0.85"/>` +
    `${bolt}</svg>`
  );
}

// --- App icons (home screen) ---

export const icWhatsAppApp = svg(
  '<path d="M12 3C7 3 3 6.9 3 11.7c0 2.2.9 4.2 2.3 5.8L4.4 21l3.7-1.2c1.2.4 2.5.7 3.9.7 5 0 9-3.9 9-8.7S17 3 12 3z" fill="currentColor"/>' +
    '<path d="M8.5 10h7M8.5 13h4.5" stroke="#128c7e" stroke-width="1.6" stroke-linecap="round"/>',
);

export const icSettingsApp = svg(
  '<circle cx="12" cy="12" r="3.4" stroke="currentColor" stroke-width="1.8"/>' +
    '<path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.4 5.4l1.7 1.7M16.9 16.9l1.7 1.7M18.6 5.4l-1.7 1.7M7.1 16.9l-1.7 1.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
);

export const icAboutApp = svg(
  '<circle cx="12" cy="12" r="8.6" stroke="currentColor" stroke-width="1.8"/>' +
    '<path d="M12 11.2v5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
    '<circle cx="12" cy="7.9" r="1.25" fill="currentColor"/>',
);

export const icContactsApp = svg(
  '<circle cx="12" cy="8.2" r="3.5" stroke="currentColor" stroke-width="1.8"/>' +
    '<path d="M5.2 19.8c.9-3.3 3.6-5.1 6.8-5.1s5.9 1.8 6.8 5.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
);

export const icPhone = svg(
  '<path d="M6.6 3.8 8.9 4l1.5 3.6-1.9 1.5a12.6 12.6 0 0 0 6.4 6.4l1.5-1.9 3.6 1.5.2 2.3c0 .9-.7 1.6-1.6 1.6A16.4 16.4 0 0 1 5 5.4c0-.9.7-1.6 1.6-1.6z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
);

export const icCamera = svg(
  '<rect x="3" y="7" width="18" height="13" rx="2.5" stroke="currentColor" stroke-width="1.7"/>' +
    '<path d="M8.5 7 10 4.5h4L15.5 7" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
    '<circle cx="12" cy="13.5" r="3.6" stroke="currentColor" stroke-width="1.7"/>',
);

export const icPhotos = svg(
  '<rect x="3" y="4.5" width="18" height="15" rx="2.5" stroke="currentColor" stroke-width="1.7"/>' +
    '<circle cx="8.6" cy="9.4" r="1.7" fill="currentColor"/>' +
    '<path d="M4.5 17.5l5-5 3.5 3.5 2.5-2.5 4 4" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
);

export const icClock = svg(
  '<circle cx="12" cy="12" r="8.6" stroke="currentColor" stroke-width="1.7"/>' +
    '<path d="M12 7.2V12l3.2 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
);

export const icClip = svg(
  '<path d="M20.4 11.6 12 20a5.4 5.4 0 0 1-7.6-7.6l8.4-8.4a3.6 3.6 0 0 1 5.1 5.1l-8.4 8.4a1.8 1.8 0 0 1-2.5-2.5l7.7-7.7" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
);

export const icX = svg(
  '<path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
);
