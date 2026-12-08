# FakeChat Studio

A phone-mockup tool with a WhatsApp-style messaging simulation. Build
realistic-looking chat conversations and device details, then present them
inside a phone frame that lives on your screen — draggable, resizable in
position, and fully editable behind the scenes.

> **Disclaimer:** FakeChat Studio is a simulation tool. Everything created
> with it is fictional. Please use it responsibly and ethically.

## Features (v0.4.4 — Phase 1–4)

- **Phone shell** — a realistic phone centered on a dark-gray stage
  (frosted dark glass and solid black also available). Drag it anywhere by
  its status bar; it stays where you drop it.
- **Live status bar** — ticking clock, carrier name, signal / Wi-Fi icons,
  and a battery indicator that reflects the configured level (turns red
  under 15%, shows a green bolt while "charging"). The clock can be frozen
  at any time from Settings.
- **Home screen** — app grid with a gradient wallpaper (or any image you
  pick as wallpaper). WhatsApp, Contacts, Settings, About and Photos are live.
- **Photos / Gallery** — every image exchanged in the chat (from either
  side) appears in the phone's Photos app, newest first. Tap any photo to
  view it full-screen; zoom with the scroll wheel, pan by dragging, close
  with the ✕, a click on the background, or Escape.
- **WhatsApp-style chat list** — the WhatsApp app opens on a list of your
  conversations (avatar, name, last-message preview, time). Tap a row to
  open the chat; **+** starts a new chat with anyone from your Contacts app;
  the pencil toggles a remove mode (removing a chat keeps the contact).
- **Contacts app** — the phone's address book: add people by name with a
  phone number or email (duplicates are rejected), tap a row to edit
  everything — photo, name, status, phone, email — and remove people
  (removing a contact also removes their chat).
- **WhatsApp-style chat** — teal header with contact avatar, name and
  status; beige chat background; green (you) and white (them) bubbles;
  per-message timestamps; tick states (sent ✓ / delivered ✓✓ / read ✓✓
  blue); date separators (Today / Yesterday / DD.MM.YYYY).
- **Image messages** — send photos from either side: the paperclip in the
  composer attaches a photo instantly, and the edit sheet can add, replace
  or remove images on any message (with optional captions). Images are
  downsampled in your browser before storage, so nothing leaves your
  computer.
- **Contact info screen** — tap the avatar or name in the chat header to
  edit the contact's name, status, phone number, email and profile photo
  (upload or remove). The same editor is reachable from the Contacts app.
- **Typing indicators** — toggle in edit mode (three-dot icon in the chat
  header) shows "typing…" in the header plus a pulsing three-dot bubble at
  the end of the chat; the state survives leaving edit mode and is meant to
  be reused by the future auto-messages flow.
- **Favicon** — teal chat-bubble badge in the browser tab.
- **Read receipts** — messages you send from the composer tick sent →
  delivered → read on their own (WhatsApp cog → Messaging toggle, on by
  default); ticks you authored in edit mode are never touched.
- **PNG export** — the side button on the phone's right edge saves the
  current screen (bezel included) as a 2× PNG.
- **Composer** — type and send messages like a real chat. Enter sends,
  Shift+Enter adds a line break, and the input auto-grows.
- **Edit mode** — a toggle in the chat header. When on, bubbles get dashed
  outlines and become clickable: edit the text, swap the sender (You/Them),
  set the exact sent time, change the tick state, or delete the message.
  The **+** button creates new messages from either side. When off, the
  chat is completely pristine — no editing traces visible.
- **Settings app (inside the phone)** — clock freeze & frozen time, battery
  level, charging state, carrier, background theme (dark gray / frosted
  dark glass / solid black), **home wallpaper from your computer** (any
  image, shown behind the home-screen app grid), a full data reset, and
  **JSON export / import** of the entire state (messages, images, contacts,
  device settings, theme, wallpaper) — export downloads a file, import
  restores one with validation (older single-chat exports are migrated
  automatically).
- **About app** — version info, description, and the project disclaimer.
- **Persistence** — everything is stored locally in your browser
  (localStorage) and survives refreshes. A "Reset all data" option restores
  the demo conversation.

## Tech stack

- **TypeScript** (strict) — no framework, no runtime dependencies
- **Vite** — dev server and production build
- Hand-written CSS and original SVG icons (no third-party assets)

## Getting started

Requires [Node.js](https://nodejs.org) 18+.

```bash
npm install        # install dev dependencies
npm run dev        # start the dev server (default: http://localhost:5173)
```

Production build:

```bash
npm run build      # type-check + bundle into dist/
npm run preview    # serve the production build locally
```

> **Windows note:** if PowerShell's execution policy blocks `npm.ps1`,
> call `npm.cmd` instead.

## Project structure

```
src/
├── main.ts          # entry: stage + phone + screen wiring
├── style.css        # all styling (stage themes, phone, apps, sheet)
├── types.ts         # shared type definitions
├── store.ts         # state, localStorage persistence, pub/sub
├── assets.ts        # original built-in demo image (SVG data URL)
├── image.ts         # image picking + client-side downsampling
├── format.ts        # WhatsApp-style time/date formatting helpers
├── dom.ts           # tiny DOM builder + toast helper
├── icons.ts         # original hand-drawn SVG icons
└── ui/
    ├── phone.ts       # phone shell, screens, drag handling
    ├── statusbar.ts   # clock / carrier / battery status bar
    ├── homescreen.ts  # home screen app grid + wallpaper
    ├── chatlist.ts    # WhatsApp-style chat list (conversation picker)
    ├── contacts.ts    # Contacts app (address book)
    ├── chat.ts        # WhatsApp-style chat app (text + image bubbles)
    ├── profile.ts     # Contact info screen (name, status, photo)
    ├── gallery.ts     # Photos app — all chat images in a grid
    ├── lightbox.ts    # full-screen photo viewer
    ├── editsheet.ts   # bottom-sheet message editor (text + image)
    ├── settings.ts    # in-phone Settings app
    └── about.ts       # About app
```

## Roadmap

- ~~**Phase 2 — Media & polish:** image messages from both sides, avatar
  uploads, home wallpaper upload, styling pass.~~ **Done in v0.2.0.**
- ~~**Phase 3 — Settings & About expansion:** JSON export/import.~~
  **Done in v0.3.0.**
- **Phase 4 — Extras:** ~~multiple conversations~~ (done in v0.4.1),
  ~~favicon & typing indicators~~ (done in v0.4.2), ~~read receipts & PNG
  export~~ (done in v0.4.3), more phone models, sound effects.
- **Future idea — Folder-backed Gallery:** select a folder on your
  computer and browse its images from the phone's Photos app
  (File System Access API, with a file-picker fallback).
- **Future ideas — media, notifications & auto-chat:** a Music app
  (pick tracks from your computer, play them from a list), videos in the
  Photos app and as chat messages, a pull-down notification shade showing
  the currently playing track, and auto-messages sent by the other side on
  a user-set interval (also surfaced as notifications).

See [PROJECT_DRAFT.md](PROJECT_DRAFT.md) for the full design document and
the history of locked-in decisions.
