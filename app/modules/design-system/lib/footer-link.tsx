import { GearIcon } from "./gear-icon.tsx";
import { PeopleIcon } from "./people-icon.tsx";
import type { ReactNode } from "react";

interface FooterLinkParts {
  readonly href: string;
  readonly active: boolean;
  readonly icon?: "gear" | "people";
  readonly label: string;
}

function linkStyle(active: boolean): string {
  if (active) {
    return "bg-accent text-foreground";
  }
  return "text-muted-foreground hover:bg-hover hover:text-foreground";
}

function currentOf(active: boolean): "page" | false {
  if (active) {
    return "page";
  }
  return false;
}

export function FooterLink(parts: FooterLinkParts): ReactNode {
  return (
    <a
      aria-current={currentOf(parts.active)}
      aria-label={parts.label}
      className={`inline-flex size-7 shrink-0 items-center justify-center rounded-[7px] [&>svg]:h-3.5 [&>svg]:w-3.5 max-md:size-11 ${linkStyle(parts.active)}`}
      href={parts.href}
      title={parts.label}
    >
      {parts.icon !== "people" && <GearIcon />}
      {parts.icon === "people" && <PeopleIcon />}
    </a>
  );
}
