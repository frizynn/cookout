interface InboxShown {
  readonly href: string;
  readonly current: boolean;
  readonly unread: number;
  readonly forYou: number;
}

interface InboxButtonParts extends InboxShown {
  readonly onFollow: () => void;
}

export type { InboxButtonParts, InboxShown };
