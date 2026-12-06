import { useCallback, useContext, useRef } from "react";
import { MessageKeys } from "./message-keys-parts.ts";
import type { ReactNode } from "react";

const UNFOCUSED = -1;

const TEXT = { unfold: "Show more" } as const;

interface FoldEndParts {
  readonly onUnfold: () => void;
}

function focusedOnArticleOf(element: unknown): void {
  if (!(element instanceof HTMLElement)) {
    return;
  }
  const article = element.closest("article");
  if (article instanceof HTMLElement) {
    article.focus();
  }
}

export function FoldEnd(parts: FoldEndParts): ReactNode {
  const { unfold } = useContext(MessageKeys);
  const { onUnfold } = parts;
  const end = useRef<HTMLButtonElement>(null);
  const handleUnfold = useCallback(() => {
    focusedOnArticleOf(end.current);
    onUnfold();
  }, [onUnfold]);
  return (
    <button
      aria-keyshortcuts={unfold.keys}
      className="-mt-1 inline-flex cursor-pointer items-center gap-1 self-start rounded-[8px] px-[6px] py-[2px] -ml-[6px] text-[13px] font-medium text-muted-foreground hover:bg-hover hover:text-foreground max-md:min-h-11"
      onClick={handleUnfold}
      ref={end}
      tabIndex={UNFOCUSED}
      type="button"
    >
      {TEXT.unfold}
      <svg
        aria-hidden="true"
        className="size-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        viewBox="0 0 16 16"
      >
        <path d="M4.5 6.5 8 10l3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
