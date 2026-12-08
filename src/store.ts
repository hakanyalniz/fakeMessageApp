import type { AppState, Contact, Conversation, Message, Side, Tick } from './types';
import { demoPhoto } from './assets';
import { toast } from './dom';

const KEY = 'fcs-state-v2';
const LEGACY_KEY = 'fcs-state-v1';

// Deniz keeps a stable id so old saves migrate into the same contact.
const DENIZ_ID = 'c-deniz';
const DENIZ_NUMBER = '+90 532 123 4567';

function uid(): string {
  return Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
}

function seed(): AppState {
  const now = Date.now();
  const H = 3_600_000;
  const messages: Message[] = [
    { id: uid(), side: 'them', text: 'Hey! Are we still on for tomorrow?', timestamp: now - 26 * H, tick: 'read' },
    { id: uid(), side: 'me', text: 'Yes! 7pm at the usual place?', timestamp: now - 25.7 * H, tick: 'read' },
    { id: uid(), side: 'them', text: 'Perfect, see you there! 🎉', timestamp: now - 25.5 * H, tick: 'read' },
    { id: uid(), side: 'me', text: 'Should I book something?', timestamp: now - 2 * H, tick: 'delivered' },
    { id: uid(), side: 'them', text: '', timestamp: now - 1.7 * H, tick: 'sent', image: demoPhoto() },
    { id: uid(), side: 'them', text: 'No need, I got it 😄', timestamp: now - 1.6 * H, tick: 'sent' },
  ];
  return {
    contacts: [{ id: DENIZ_ID, name: 'Deniz', number: DENIZ_NUMBER, status: 'online' }],
    conversations: [{ contactId: DENIZ_ID, messages }],
    device: { clockFrozen: false, frozenTime: '21:30', battery: 82, charging: false, carrier: 'Turkcell', readReceipts: true, soundVolume: 70 },
    theme: 'gray',
  };
}

function isValidV2(p: unknown): p is AppState {
  const v = p as Partial<AppState> | null;
  return (
    !!v &&
    typeof v === 'object' &&
    Array.isArray(v.contacts) &&
    Array.isArray(v.conversations) &&
    !!v.device &&
    !!v.theme
  );
}

// Old saves predate some device fields; fill them in instead of migrating.
function withDefaults(s: AppState): AppState {
  if (s.device.readReceipts === undefined) s.device.readReceipts = true;
  if (s.device.soundVolume === undefined) s.device.soundVolume = 70;
  return s;
}

// Converts a v1 save (single conversation: messages + contact) into v2.
function migrateV1(raw: string): AppState | null {
  try {
    const p = JSON.parse(raw) as {
      messages?: Message[];
      device?: AppState['device'];
      contact?: { name?: string; status?: string; avatar?: string };
      theme?: AppState['theme'];
      wallpaper?: string;
    };
    if (!Array.isArray(p.messages) || !p.contact || !p.device || !p.theme) return null;
    return {
      contacts: [
        {
          id: DENIZ_ID,
          name: p.contact.name ?? 'Deniz',
          number: DENIZ_NUMBER,
          status: p.contact.status ?? 'online',
          avatar: p.contact.avatar,
        },
      ],
      conversations: [{ contactId: DENIZ_ID, messages: p.messages }],
      device: p.device,
      theme: p.theme,
      wallpaper: p.wallpaper,
    };
  } catch {
    return null;
  }
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isValidV2(parsed)) return withDefaults(parsed);
    }
  } catch {
    // corrupted save — fall through to legacy/seed
  }
  const legacy = localStorage.getItem(LEGACY_KEY);
  if (legacy) {
    const migrated = migrateV1(legacy);
    if (migrated) return withDefaults(migrated);
  }
  return seed();
}

let state: AppState = load();
// First run / migrated save: write the current shape back immediately.
try {
  if (!localStorage.getItem(KEY)) persist();
} catch {
  // storage unavailable — keep running in memory
}
const listeners = new Set<() => void>();
let storageWarned = false;
let activeChatId: string | null = null;

function persist(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage full — keep running in memory, warn once
    if (!storageWarned) {
      storageWarned = true;
      toast('Storage is full — changes are kept in memory only.');
    }
  }
}

function emit(): void {
  for (const fn of listeners) fn();
}

export function getState(): AppState {
  return state;
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function update(mutate: (s: AppState) => void): void {
  const next = structuredClone(state);
  mutate(next);
  state = next;
  persist();
  emit();
}

// --- active conversation (which chat is open on the phone) ---

export function getActiveChatId(): string | null {
  return activeChatId;
}

export function setActiveChat(id: string | null): void {
  activeChatId = id;
  // Emit so open screens (chat, contact info) re-render for the new
  // conversation immediately — otherwise they keep showing stale content
  // until the next unrelated state change.
  emit();
}

export function getContact(id: string | null | undefined): Contact | undefined {
  if (!id) return undefined;
  return state.contacts.find((c) => c.id === id);
}

export function getConversation(contactId: string | null | undefined): Conversation | undefined {
  if (!contactId) return undefined;
  return state.conversations.find((c) => c.contactId === contactId);
}

export function getActiveConversation(): Conversation | undefined {
  return getConversation(activeChatId);
}

export function findMessage(id: string): Message | undefined {
  for (const conv of state.conversations) {
    const m = conv.messages.find((x) => x.id === id);
    if (m) return m;
  }
  return undefined;
}

// --- messages (always within the active conversation) ---

export function addMessage(
  side: Side,
  text: string,
  timestamp = Date.now(),
  tick: Tick = 'sent',
  image?: string,
  simulate = true,
): void {
  if (!activeChatId) return;
  const id = uid();
  update((s) => {
    const conv = s.conversations.find((c) => c.contactId === activeChatId);
    if (!conv) return;
    const m: Message = { id, side, text, timestamp, tick };
    if (image) m.image = image;
    conv.messages.push(m);
  });
  // Read-receipt simulation: composer-sent messages tick sent → delivered →
  // read on their own, like a real chat. The composer leaves `simulate` on
  // (the default); messages staged in the edit sheet pass `false`, so an
  // authored tick — including the default 'sent' — is never advanced.
  if (simulate && side === 'me' && tick === 'sent' && state.device.readReceipts) {
    scheduleTick(id, 1_000, 'sent', 'delivered');
    scheduleTick(id, 2_500, 'delivered', 'read');
  }
}

function scheduleTick(id: string, delayMs: number, from: Tick, to: Tick): void {
  window.setTimeout(() => {
    update((s) => {
      for (const conv of s.conversations) {
        const m = conv.messages.find((x) => x.id === id);
        if (m && m.tick === from) {
          m.tick = to;
          return;
        }
      }
    });
  }, delayMs);
}

export function deleteMessage(id: string): void {
  update((s) => {
    for (const conv of s.conversations) {
      const i = conv.messages.findIndex((m) => m.id === id);
      if (i >= 0) {
        conv.messages.splice(i, 1);
        return;
      }
    }
  });
}

// --- contacts ---

export function addContact(name: string, number: string, email = ''): Contact {
  const id = uid();
  update((s) => {
    s.contacts.push({ id, name, number, email, status: 'online' });
  });
  return getContact(id)!;
}

// --- duplicate detection (phone or email) ---

export type DuplicateField = 'phone' | 'email';

function normPhone(p: string): string {
  return p.replace(/[\s\-().]/g, '');
}

function normEmail(e: string): string {
  return e.trim().toLowerCase();
}

// Finds an existing contact that already uses this phone number or email.
// excludeId lets an editor skip the contact being edited.
export function findDuplicateContact(
  number: string,
  email: string,
  excludeId?: string,
): { contact: Contact; field: DuplicateField } | undefined {
  const np = normPhone(number);
  const ne = normEmail(email);
  for (const c of state.contacts) {
    if (c.id === excludeId) continue;
    if (np && normPhone(c.number) === np) return { contact: c, field: 'phone' };
    if (ne && c.email && normEmail(c.email) === ne) return { contact: c, field: 'email' };
  }
  return undefined;
}

export function updateContact(id: string, patch: Partial<Omit<Contact, 'id'>>): void {
  update((s) => {
    const c = s.contacts.find((x) => x.id === id);
    if (c) Object.assign(c, patch);
  });
}

// Removing a contact also removes their conversation.
export function removeContact(id: string): void {
  update((s) => {
    s.contacts = s.contacts.filter((c) => c.id !== id);
    s.conversations = s.conversations.filter((c) => c.contactId !== id);
  });
  if (activeChatId === id) activeChatId = null;
}

// --- conversations ---

export function startConversation(contactId: string): void {
  update((s) => {
    if (!s.conversations.some((c) => c.contactId === contactId)) {
      s.conversations.push({ contactId, messages: [] });
    }
  });
}

export function setTyping(contactId: string, on: boolean): void {
  update((s) => {
    const conv = s.conversations.find((c) => c.contactId === contactId);
    if (conv) conv.typing = on;
  });
}

// Removes only the chat — the contact stays in the Contacts app.
export function removeConversation(contactId: string): void {
  update((s) => {
    s.conversations = s.conversations.filter((c) => c.contactId !== contactId);
  });
  if (activeChatId === contactId) activeChatId = null;
}

export function resetAll(): void {
  state = seed();
  activeChatId = null;
  persist();
  emit();
}

// Replaces the whole state from parsed JSON (Settings → Import).
// Accepts v2 exports directly and v1 exports via migration.
// Returns false when the data doesn't look like a FakeChat export.
export function replaceState(data: unknown): boolean {
  if (isValidV2(data)) {
    state = withDefaults(data);
    activeChatId = null;
    persist();
    emit();
    return true;
  }
  try {
    const migrated = migrateV1(JSON.stringify(data));
    if (!migrated) return false;
    state = withDefaults(migrated);
    activeChatId = null;
    persist();
    emit();
    return true;
  } catch {
    return false;
  }
}
