import type { ReactNode } from "react";

const LOOK =
  "relative inline-flex h-[22px] w-[38px] shrink-0 rounded-full bg-switch-off transition-colors duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] peer-checked:bg-strong peer-focus-visible:ring-2 peer-focus-visible:ring-link peer-disabled:opacity-50 after:absolute after:top-[3px] after:left-[3px] after:size-[16px] after:rounded-full after:bg-white after:shadow-[0_1px_2px_rgb(0_0_0/0.3)] after:transition-transform after:duration-[260ms] after:ease-[cubic-bezier(0.22,1,0.36,1)] peer-checked:after:translate-x-[16px] peer-checked:after:bg-strong-ink motion-reduce:transition-none motion-reduce:after:transition-none";

export function SwitchMark(): ReactNode {
  return <span aria-hidden="true" className={LOOK} />;
}
