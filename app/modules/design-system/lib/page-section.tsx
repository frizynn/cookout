import { GROUP_CARD, GROUP_LABEL } from "./group-card.ts";
import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";

interface PageSectionParts {
  readonly label: string;
  readonly href: string;
  readonly focused: boolean;
  readonly children: ReactNode;
}

export function PageSection(parts: PageSectionParts): ReactNode {
  const { focused } = parts;
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const element = heading.current;
    if (focused && element !== null) {
      element.focus();
    }
  }, [focused]);
  return (
    <section aria-labelledby={id} className="flex flex-col">
      <h2 className={`outline-none ${GROUP_LABEL}`} id={id} ref={heading} tabIndex={-1}>
        <a className="hover:text-foreground" href={parts.href}>
          {parts.label}
        </a>
      </h2>
      <div className={GROUP_CARD}>{parts.children}</div>
    </section>
  );
}
