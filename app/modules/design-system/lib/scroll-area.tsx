import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { AgentIcon } from "./agent-icon.tsx";
import type { ReactNode } from "react";

const NEAR_THE_END = 80;

interface ScrollAreaParts {
  readonly label: string;
  readonly toEnd?: string;
  readonly count: number;
  readonly children: ReactNode;
}

function scrolledToEnd(area: unknown, atEnd: () => boolean): void {
  if (area instanceof HTMLElement && atEnd()) {
    area.scrollTop = area.scrollHeight;
  }
}

function followed(content: unknown, atEnd: () => boolean): () => void {
  const observers: ResizeObserver[] = [];
  if (content instanceof HTMLElement && "ResizeObserver" in globalThis) {
    const observer = new ResizeObserver(() => {
      scrolledToEnd(content.parentElement, atEnd);
    });
    observer.observe(content);
    observers.push(observer);
  }
  return () => {
    for (const observer of observers) {
      observer.disconnect();
    }
  };
}

function behaviorNow(): ScrollBehavior {
  if (globalThis.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    return "smooth";
  }
  return "auto";
}

export function ScrollArea(parts: ScrollAreaParts): ReactNode {
  const { count } = parts;
  const area = useRef<HTMLElement>(null);
  const atEnd = useRef(true);
  const [scrolledUp, setScrolledUp] = useState(false);
  const shown = useRef<number | null>(null);
  const handleScroll = useCallback(() => {
    const element = area.current;
    atEnd.current = element === null || element.scrollHeight - element.scrollTop - element.clientHeight < NEAR_THE_END;
    setScrolledUp(!atEnd.current);
  }, []);
  const handleToEnd = useCallback(() => {
    const element = area.current;
    if (element !== null) {
      element.scrollTo({ behavior: behaviorNow(), top: element.scrollHeight });
    }
  }, []);
  const content = useCallback((inner: unknown) => followed(inner, () => atEnd.current), []);
  useLayoutEffect(() => {
    const element = area.current;
    if (element !== null && shown.current !== count && atEnd.current) {
      element.scrollTop = element.scrollHeight;
    }
    shown.current = count;
  }, [count]);
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <section
        aria-label={parts.label}
        className="min-h-0 flex-1 overflow-y-auto pb-2"
        onScroll={handleScroll}
        ref={area}
      >
        <div ref={content}>{parts.children}</div>
      </section>
      {typeof parts.toEnd === "string" && scrolledUp && (
        <button
          aria-label={parts.toEnd}
          className="absolute bottom-[10px] left-1/2 inline-flex h-[32px] w-[32px] -translate-x-1/2 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-md transition-[scale,color] duration-150 ease-out hover:text-foreground enabled:active:scale-[0.96] motion-safe:animate-pop-in"
          onClick={handleToEnd}
          title={parts.toEnd}
          type="button"
        >
          <AgentIcon name="down" />
        </button>
      )}
    </div>
  );
}
