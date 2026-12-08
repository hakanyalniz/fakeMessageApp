# Project Plan — "FakeChat Studio" (working title)

A web-based tool that renders a realistic phone mockup containing a fully
editable messaging-app simulation. Everything visible (messages, images,
profile, status bar, timestamps, wallpapers) can be crafted by the user,
making it suitable for mockups, demos, content creation, or pranks.

> Status: **Approved direction** — key decisions locked (see §7).
> Next step: scaffold Phase 1.

---

## 1. Core Concept

- The screen shows a **phone mockup centered in the browser window**.
- The phone is **draggable** by grabbing its top part (the status bar area).
- Inside the phone runs a simulated **mobile OS** with:
  - a **home screen** (with wallpaper),
  - a **messaging app** (the star of the show),
  - a **settings app**,
  - an **about app**.

## 2. Feature Breakdown

### 2.1 Phone shell
| Feature | Details |
|---|---|
| Centered phone frame | Realistic device bezel, rounded corners, notch/punch-hole optional |
| Draggable | Click-and-drag on the top part of the phone (status bar) |
| Status bar | Live clock (simulated), battery level, signal/Wi-Fi icons — all editable |
| Home screen | Wallpaper (user-selectable image from computer), app icons |
| App switching | Tap icons to open/close apps; back gesture or button to return home |

### 2.2 Messaging app
- **Two-sided conversation**: messages can be added as "me" (right side) or
  "them" (left side), rendered like a real chat (WhatsApp/iMessage style).
- **Message composer**: text input; also supports attaching **images** from
  either side.
- **Edit any message**: long-press / context menu to edit content, change the
  sent time (absolute or relative, e.g. "5m ago"), delete, or swap sender.
- **Typing indicators / read receipts** (optional, phase 2): "typing…",
  double-check marks, "last seen" text.
- **Conversation list screen** (optional, phase 2): multiple chats, each with
  its own contact.
- **Contact profile**: name, avatar (upload from computer), phone number,
  status text — editable.
- **Your own profile**: name, avatar (upload), phone number.

### 2.3 Settings app
- Toggle/adjust: status bar time (manual or "real time"), battery %, battery
  icon state (charging), carrier name, network type (LTE/5G/Wi-Fi).
- Wallpaper picker for the home screen (and possibly per-chat wallpapers).
- Background theme for the area *outside* the phone:
  - **Dark gray (default)**
  - **Frosted dark glass** (blurred/translucent panel look)
  - (future: solid colors, gradients, custom image)
- Phone model/frame style (phase 2).
- Reset / clear conversation data.

### 2.4 About app
- App name, version, short description.
- Credits / author, maybe a changelog or "tips" section.

## 3. Visual Design Notes

- **Outside the phone**: default dark gray; optional frosted dark glass
  (e.g., `backdrop-filter: blur()` over a subtle gradient).
- **Phone**: centered by default; drag via top region only, so accidental
  drags don't happen while using apps.
- **Messaging app UI**: should closely mimic a mainstream messenger so the
  output looks convincing — bubble shapes, colors, spacing, font sizes.
- **Animations**: subtle app open/close transitions (scale/fade), typing
  indicator pulse, message send animation.

## 4. Proposed Tech Stack

| Concern | Choice | Why |
|---|---|---|
| App type | **Single-page web app (SPA)** | Matches the browser-based vision; easy to share |
| Language | **Modern TypeScript** (ES2022+, strict mode) | Decided — no framework for now |
| Framework | **None** — vanilla TS with small view helpers | Decided; move to React later *if* complexity demands |
| Build tool | **Vite** (vanilla-ts template) | Fast dev server, native TS, zero config |
| State | Plain module store + `localStorage` persistence | Conversations/settings survive refresh |
| Styling | Plain CSS (one file per component area) | No dependencies, full control over chat visuals |
| Images | File inputs → downscaled data URLs | "Select file from computer" requirement |
| Export | Optional later: PNG snapshot of the phone | Useful for mockups |

Alternative if you'd rather ship a desktop/mobile app later: wrap with
Electron or Capacitor — keeping it web-first keeps that door open.

## 5. Suggested Architecture (logical)

```
App (browser)
├── Stage            ← background theme + phone positioning
│   └── PhoneShell   ← bezel, status bar, drag handling
│       ├── HomeScreen      ← wallpaper, app icons
│       ├── MessagingApp    ← chat list, conversation, composer
│       ├── SettingsApp     ← all configurables
│       └── AboutApp
└── Store            ← conversations, profiles, device settings, theme
```

Data model sketch:
- `Profile { name, avatar, phone, status }` (self + contact)
- `Message { id, side, type: text|image, content, timestamp, edited? }`
- `DeviceSettings { time, battery, charging, carrier, network }`
- `AppearanceSettings { backgroundTheme, homeWallpaper, frameStyle }`

## 6. Phased Build Plan

- **Phase 1 — Phone shell + core chat (MVP)** — DONE (v0.1.0)
  Centered draggable phone, status bar (editable time/battery/carrier,
  ticking clock with freeze toggle), home screen, WhatsApp-styled messaging
  app with two-sided text messages + composer, edit mode (edit/add/delete
  messages, change side/timestamp/tick state), date separators, WhatsApp
  time formatting, minimal Settings & About apps, background themes
  (gray/frosted/black), localStorage persistence.
- **Phase 2 — Media & polish** — DONE (v0.2.1)
  Image messages from both sides (composer paperclip + edit-sheet image
  field, client-side downsampling to keep localStorage small), contact
  avatar upload, home wallpaper upload from the computer, WhatsApp-style
  image bubbles with overlaid timestamps. Contact editing (name, status,
  photo) moved out of Settings into a Contact info screen opened by
  tapping the chat header avatar/name. Full-screen photo viewer (lightbox)
  and a Photos/Gallery app listing every chat image.
- **Phase 3 — Settings & About** — DONE (v0.3.0)
  Settings app (time/battery/carrier controls, background themes incl.
  frosted glass), About app and reset were delivered with Phase 1; Phase 3
  added full-state JSON export (download) and validated import (replace),
  closing the phase. Also included the Phase 2 follow-ups: full-screen
  photo viewer with scroll zoom + drag pan, Photos/Gallery app, and the
  WhatsApp-style timestamp notch.
- **Phase 4 — Extras (nice-to-haves)** — in progress
  - **Step 1 — Multiple conversations** — DONE (v0.4.1). State reshaped to
    `contacts[] + conversations[]` (v2 save key, v1 saves migrate
    losslessly). New WhatsApp-style chat-list screen (last-message
    previews, times, "+" picker of contacts without a chat, pencil remove
    mode) and a Contacts app (add/remove people by name + number). The
    chat, edit sheet, profile screen and gallery are conversation-aware;
    contact info now also edits the phone number. Seed keeps Deniz only.
  - **Step 2 — Favicon & typing indicators** — DONE (v0.4.2). SVG favicon
    (public/favicon.svg, linked in index.html with a theme-color meta);
    per-conversation `typing` flag; the header shows "typing…" and a
    pulsing three-dot bubble ends the chat. The toggle lives inside edit
    mode (third header icon) so the pristine header stays clean, while the
    typing state persists after edit mode is off. Designed so the future
    auto-messages flow can reuse the same flag (typing → deliver → clear).
  - **Step 3 — Read receipts & PNG export** — DONE (v0.4.3). Composer-sent
    messages tick sent → delivered → read on their own (Settings → Messaging
    toggle, default on); authored/seeded/edited ticks are never touched, so
    staged conversations keep exactly the ticks they were given. The phone's
    right edge gained a side button that rasterizes the phone (bezel + current
    screen, transparent outside) to a 2× PNG via an SVG foreignObject with the
    app stylesheet embedded — no runtime dependencies.
    Follow-ups (still 0.4.3): the SVG is handed to the canvas as a data URL
    (Chromium taints canvases drawing blob-URL SVG images) and animations
    are frozen in the raster (the SVG image starts at t=0, where the
    screen-in fade would capture the active screen at opacity 0); the
    sheet's time input carries seconds so staged messages keep true send
    order within a minute.
  - **Step 4 — Authored ticks stay authored & WhatsApp cog sheet** — DONE
    (v0.4.4). The read-receipt simulation now fires only for composer-sent
    messages: `addMessage` gained an explicit `simulate` flag (default on)
    and the edit sheet passes `false`, so a staged message keeps exactly the
    tick it was given instead of ticking to blue on its own. A cog button in
    the WhatsApp headers (chat list: right of +/pencil; open chat: right of
    the pencil, and unmoved when edit mode extends +/typing to the left)
    opens a bottom sheet with the WhatsApp-side settings — currently the
    Messaging section (read receipts), which is its single home (the
    duplicate Messaging section was removed from the phone Settings app);
    further entries to follow.
  - **Step 5 — Sound effects & phone volume** — DONE (v0.4.5). Three tiny
    synthesized cues (button click, message send, app open) live as WAV
    assets in `public/sfx/` (regenerate with `node scripts/gen-sfx.mjs`)
    and play through a lazily-created AudioContext scaled by a master
    volume; one delegated click listener on the phone screen fires the
    click/open cues while the composer send plays its own (Enter included).
    Settings gained a Sound section with a 0–100 volume slider; 0 mutes.
  - Remaining: more phone models.
- **Future idea — Folder-backed Gallery app** *(proposed 2026-12-05)*
  The user selects a folder on their computer (via the File System Access
  API, `showDirectoryPicker`), and the images inside it can be viewed from
  the Gallery (Photos) app on the phone's home screen — turning the fake
  phone's gallery into a real, personal image viewer for mockups. The
  Photos icon already sits on the home screen as a placeholder; browser
  support for directory picking is Chromium-based browsers only, with a
  plain file-picker fallback elsewhere.
- **Future ideas — media, notifications & auto-chat** *(proposed
  2026-12-06)*
  1. **Music app** — a new home-screen app: pick audio files from the
     computer, see the list of added tracks inside the app, play/pause any
     of them. Media files are too big for localStorage — session object
     URLs, or IndexedDB if tracks should survive refreshes.
  2. **Photos app videos** — the Gallery app also lists and plays videos,
     not just images (same full-screen viewer pattern).
  3. **Video messages** — the chat can send and display videos from either
     side (paperclip accepts video; video bubbles in the conversation).
  4. **Pull-down notification shade** — drag/swipe down from the status
     bar to open a notification area showing, e.g., the currently playing
     track with play/pause controls.
  5. **Auto-messages** — the other side sends a set of preset messages on
     a user-configured interval (e.g. every 2/3/4 s or custom); each
     auto-message also appears as a notification in the shade.
  Dependencies worth noting: the shade (4) is the natural host for music
  (1) and auto-message (5) notifications, so building 4 first makes 1 and
  5 simpler.

## 7. Locked Decisions

1. **Visual style: WhatsApp** — emulate WhatsApp's look (green bubbles for
   "me", white/gray for "them", header with avatar + contact name, double
   checkmarks, distinctive composer bar). Telegram/iMessage styles are a
   possible future theme, not phase 1.
2. **Drag: phone moves and stays** where dropped. No snap-back. Drag handle
   is the top/status-bar area only.
3. **Chat look: pristine** — editing happens in a dedicated **edit mode**
   (toggle). When edit mode is off, bubbles are click-inert and the chat
   looks exactly like a real WhatsApp conversation.
4. **Settings: inside the phone only** — no outside toolbar. All
   configurables (time, battery, carrier, themes, wallpapers, profiles)
   live in the in-phone Settings app.
5. **TypeScript, vanilla, modern** — Vite vanilla-ts template, strict TS,
   no framework. React only if we hit real complexity limits.
6. **Behavior: illusion-first, with real app-like behavior where cheap.**
   Specifically: messages persist and render instantly; composer auto-grows;
   timestamps format like WhatsApp ("HH:MM", "Yesterday", day names);
   date separators between day groups; tick states (sent → delivered →
   read) settable per message; avatar initials fallback. Explicitly *out of
   scope* for now: auto-replies, typing simulation, search, groups,
   voice notes.
7. **Contact editing lives behind the chat header** — tapping the avatar
   or name opens a Contact info screen (name, status, profile photo with
   upload/remove). Settings holds device & appearance options only.
   *(Agreed 2026-12-05, during Phase 2.)*

## 8. Finalized Details (agreed 2026-12-05)

- **Clock**: ticks forward from the set time by default, with a "freeze"
  toggle in Settings. *(Agreed: toggle option.)*
- **Conversations**: single chat with one contact in Phase 1; chat-list
  screen with multiple chats expands later. *(Agreed.)* Delivered in
  Phase 4 step 1 (v0.4.1).
- **Removing a chat vs. a contact**: removing a conversation from the
  WhatsApp list only deletes the chat — the person stays in the Contacts
  app and can be re-added with "+". Removing a contact in the Contacts
  app deletes both the contact and their chat. Seed data keeps Deniz
  only (with a fake phone number). *(Agreed 2026-12-06.)*
- **Versioning policy**: phase = minor bump (0.4.x → 0.5.x → …); each step
  inside a phase = patch bump. Phase 4 record: 0.4.1 multiple
  conversations, 0.4.2 favicon & typing indicators, 0.4.3 read receipts &
  PNG export. *(Agreed 2026-12-08.)* Bug fixes inside a phase do not bump
  the version.
- **Read-receipt scope**: the tick simulation only advances composer-sent
  messages created with the default tick; seeded, staged and edited ticks
  stay as authored so screenshots keep their intended state. A bulk "mark
  all as read" was discussed and deferred (it would only help authored
  conversations — niche). *(Agreed 2026-12-08.)*
- **PNG export approach**: dependency-free SVG foreignObject rasterization
  with the app stylesheet embedded in the SVG; the trigger is a side hardware
  button on the phone frame so the export always matches the visible screen.
  *(Agreed 2026-12-08.)*
- **JSON export/import**: included in Phase 3 (v0.3.0). *(Agreed.)*
- **Disclaimer**: subtle "simulation tool" note in the About app. *(Agreed.)*
- **Phase 1 now also includes minimal Settings & About apps** so the phone
  is coherent from the start (full settings depth — wallpapers, avatar
  uploads, image messages — remains Phase 2).

## 8. Risks / Considerations

- **Realism vs. effort**: convincing chat UIs are detail-heavy; start with
  one reference style and iterate.
- **Drag + app interaction conflict**: restrict drag handle to the status
  bar; make sure taps inside apps aren't eaten by drag logic.
- **Image storage**: large photos in localStorage can exceed ~5 MB quota;
  plan for IndexedDB or downscaled uploads if this bites.
- **Ethics note**: tools like this can be misused (fabricated screenshots).
  Consider an "About" disclaimer and/or a subtle watermark toggle — your
  call.
