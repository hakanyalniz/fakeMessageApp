export type Side = 'me' | 'them';
export type Tick = 'sent' | 'delivered' | 'read';
export type BackgroundTheme = 'gray' | 'frosted' | 'black';

export interface Message {
  id: string;
  side: Side;
  text: string;
  timestamp: number;
  tick: Tick;
  image?: string; // data URL
}

export interface DeviceSettings {
  clockFrozen: boolean;
  frozenTime: string; // "HH:MM"
  battery: number; // 0-100
  charging: boolean;
  carrier: string;
  readReceipts: boolean;
  soundVolume: number; // 0-100, 0 mutes the phone
}

export interface Contact {
  id: string;
  name: string;
  number: string;
  email?: string;
  status: string;
  avatar?: string; // data URL
}

export interface Conversation {
  contactId: string;
  messages: Message[];
  /** Scene flag: contact is "typing" (header text + dots bubble). */
  typing?: boolean;
}

export interface AppState {
  contacts: Contact[];
  conversations: Conversation[];
  device: DeviceSettings;
  theme: BackgroundTheme;
  wallpaper?: string; // data URL for the home screen
}
