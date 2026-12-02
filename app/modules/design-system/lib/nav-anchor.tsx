import type { NavLinkParts } from "./parts.ts";
import type { ReactNode } from "react";

const ICONS = {
  channel: null,
  inbox: (
    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 16 16">
      <path d="M2 9h3l1 2h4l1-2h3M3.5 3h9L14 9v4H2V9z" strokeLinejoin="round" />
    </svg>
  ),
  people: (
    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 16 16">
      <circle cx="6" cy="5.5" r="2.5" />
      <path
        d="M1.5 13.5c.5-2.5 2.3-4 4.5-4s4 1.5 4.5 4M11 3.2a2.4 2.4 0 010 4.6M12.5 9.8c1 .6 1.8 1.9 2 3.7"
        strokeLinecap="round"
      />
    </svg>
  ),
} as const;

const SPOKEN = { channel: "#", inbox: "", people: "" } as const;

const MARKS = {
  channel: "before:content-['#']",
  inbox: "",
  people: "",
} as const;

function linkStyle(parts: NavLinkParts): string {
  if (parts.active) {
    return "bg-accent text-foreground";
  }
  return "text-foreground hover:bg-hover";
}

function textStyle(parts: NavLinkParts): string {
  if (parts.marked) {
    return "font-semibold";
  }
  return "";
}

function currentOf(active: boolean): "page" | false {
  if (active) {
    return "page";
  }
  return false;
}

interface NavAnchorParts {
  readonly link: NavLinkParts;
}

export function NavAnchor(parts: NavAnchorParts): ReactNode {
  const { link } = parts;
  return (
    <a
      aria-current={currentOf(link.active)}
      className={`flex min-h-[36px] min-w-0 flex-1 items-center gap-[10px] rounded-[10px] px-[8px] py-[7px] text-[14px] leading-[1.4] max-md:min-h-11 max-md:px-3 max-md:text-[15px] max-md:active:bg-accent ${linkStyle(link)}`}
      href={link.href}
    >
      <span
        aria-hidden="true"
        className={`flex w-[14px] shrink-0 justify-center text-faint ${MARKS[link.icon]}`}
        data-look="hash"
      >
        {ICONS[link.icon]}
      </span>
      <span className={`flex-1 truncate ${textStyle(link)}`}>
        {SPOKEN[link.icon] !== "" && <span className="sr-only">{SPOKEN[link.icon]}</span>}
        {link.label}
      </span>
      {link.children}
    </a>
  );
}
