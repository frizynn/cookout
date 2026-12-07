import { useCallback, useState } from "react";

const PAGE = 20;

interface FeedFold {
  readonly open: boolean;
  readonly shown: number;
  readonly page: number;
  readonly onToggle: () => void;
  readonly onShowMore: () => void;
}

interface FeedFoldStart {
  readonly open: boolean;
  readonly page: number;
}

const OPEN_BY_PAGES: FeedFoldStart = { open: true, page: PAGE };

function useFeedFold(start: FeedFoldStart = OPEN_BY_PAGES): FeedFold {
  const { page } = start;
  const [open, setOpen] = useState(start.open);
  const [shown, setShown] = useState(page);
  const onToggle = useCallback(() => {
    setOpen((before) => !before);
  }, []);
  const onShowMore = useCallback(() => {
    setShown((before) => before + page);
  }, [page]);
  return { onShowMore, onToggle, open, page, shown };
}

interface MoreLeft {
  readonly left: number;
  readonly page?: number;
}

function moreTextOf({ left, page = PAGE }: MoreLeft): string {
  return `Show ${String(Math.min(left, page))} more`;
}

export { type FeedFold, moreTextOf, useFeedFold };
