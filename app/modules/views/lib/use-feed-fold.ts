import { useCallback, useState } from "react";

const PAGE = 20;

interface FeedFold {
  readonly open: boolean;
  readonly shown: number;
  readonly onToggle: () => void;
  readonly onShowMore: () => void;
}

function useFeedFold(): FeedFold {
  const [open, setOpen] = useState(true);
  const [shown, setShown] = useState(PAGE);
  const onToggle = useCallback(() => {
    setOpen((before) => !before);
  }, []);
  const onShowMore = useCallback(() => {
    setShown((before) => before + PAGE);
  }, []);
  return { onShowMore, onToggle, open, shown };
}

function moreTextOf(left: number): string {
  return `Show ${String(Math.min(left, PAGE))} more`;
}

export { type FeedFold, moreTextOf, useFeedFold };
