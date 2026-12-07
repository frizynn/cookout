import type { ReactNode } from "react";

const LOOK =
  "relative z-10 inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-transparent px-[12px] py-[7px] text-[13px] leading-[1.4] whitespace-nowrap text-muted-foreground transition hover:bg-hover hover:text-foreground max-md:min-h-11 max-md:px-4 max-md:text-[15px]";

interface NeedsYouLinkProps {
  readonly href: string;
  readonly children: ReactNode;
}

export function NeedsYouLink(props: NeedsYouLinkProps): ReactNode {
  return (
    <a className={LOOK} href={props.href}>
      {props.children}
    </a>
  );
}
