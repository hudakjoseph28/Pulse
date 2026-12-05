export type SenderId = 'noah' | 'eli';

export type MessageItem =
  | {
      id: string;
      kind: 'timestamp';
      label: string;
    }
  | {
      id: string;
      kind: 'text';
      sender: SenderId;
      text: string;
      typingBefore?: boolean;
    }
  | {
      id: string;
      kind: 'link';
      sender: SenderId;
      typingBefore?: boolean;
      preview: LinkPreviewData;
    };

export interface LinkPreviewData {
  title: string;
  subtitle: string;
  url: string;
}

export interface ContactInfo {
  id: SenderId;
  displayName: string;
  initials: string;
  avatarColor: string;
}

export const GROUP_CHAT = {
  name: 'Huskies Game Night',
  members: 'Eli, Noah & Maya',
  timestamp: 'Tonight 6:42 PM · Gampel',
} as const;

export const NOAH: ContactInfo = {
  id: 'noah',
  displayName: 'Noah',
  initials: 'N',
  avatarColor: '#5AC8FA',
};

export const ELI: ContactInfo = {
  id: 'eli',
  displayName: 'Eli',
  initials: 'E',
  avatarColor: '#000E2F',
};

export const FRIEND = ELI;

export const LINK_PREVIEW: LinkPreviewData = {
  title: 'Pulse by Synchrony',
  subtitle: 'Your first card, built to explain itself.',
  url: 'pulsebysynchrony.demo',
};

/** Final demo script — 7 text bubbles + 1 link */
export const CONVERSATION: MessageItem[] = [
  {
    id: 'ts-1',
    kind: 'timestamp',
    label: GROUP_CHAT.timestamp,
  },
  {
    id: 'm-1',
    kind: 'text',
    sender: 'eli',
    text: 'you going to the Huskies game?',
  },
  {
    id: 'm-2',
    kind: 'text',
    sender: 'noah',
    text: 'can’t. don’t get paid till friday 😭',
  },
  {
    id: 'm-3',
    kind: 'text',
    sender: 'eli',
    text: 'have you seen Pulse by Synchrony?',
    typingBefore: true,
  },
  {
    id: 'm-4',
    kind: 'text',
    sender: 'noah',
    text: 'nah what is it?',
  },
  {
    id: 'm-5',
    kind: 'text',
    sender: 'eli',
    text: 'it’s the first student card that makes finance feel fun and rewarding',
    typingBefore: true,
  },
  {
    id: 'm-6',
    kind: 'text',
    sender: 'eli',
    text: 'i’ll send you the link',
  },
  {
    id: 'm-7',
    kind: 'link',
    sender: 'eli',
    typingBefore: true,
    preview: LINK_PREVIEW,
  },
  {
    id: 'm-8',
    kind: 'text',
    sender: 'noah',
    text: 'i’ll check it out',
  },
];

export const TEXT_BUBBLE_COUNT = 7;

export const DEMO_READ_PAUSE_MS = 1700;

export const NOAH_TYPING_DURATION_MS = 1700;

export const DEMO_FRIEND_TYPING_MS = 900;

export const DEMO_LINK_TYPING_MS = 750;

export const DEMO_TIMESTAMP_PAUSE_MS = 550;

export const DEMO_PRE_LINK_PULSE_MS = 900;

/** Short pause between back-to-back Eli bubbles */
export const DEMO_QUICK_FOLLOW_MS = 420;
