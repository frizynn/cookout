const SEGMENT =
  "flex min-w-max flex-auto items-center justify-center gap-1 rounded-[8px] px-[12px] py-[6px] text-[13px] leading-[1.4] whitespace-nowrap transition-colors focus-visible:ring-1 focus-visible:outline-none max-md:min-h-10 max-md:text-sm";

function segmentLook(on: boolean): string {
  if (on) {
    return `${SEGMENT} bg-accent text-foreground shadow-[inset_0_1px_0_var(--color-lift)]`;
  }
  return `${SEGMENT} text-muted-foreground hover:text-foreground`;
}

export { segmentLook };
