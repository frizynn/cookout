import type { ReactNode } from "react";

const LOOK =
  "relative z-10 inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-border px-[12px] py-[7px] text-[13px] leading-[1.4] whitespace-nowrap text-foreground transition hover:bg-hover motion-safe:active:scale-[0.97] max-md:min-h-11 max-md:px-4 max-md:text-[15px]";

interface NeedsYouButtonProps {
  readonly keys: string;
  readonly onClick: () => void;
  readonly children: ReactNode;
}

export function NeedsYouButton(props: NeedsYouButtonProps): ReactNode {
  const handleClick = props.onClick;
  return (
    <button aria-keyshortcuts={props.keys} className={LOOK} onClick={handleClick} type="button">
      {props.children}
    </button>
  );
}
