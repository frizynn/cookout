const SEGMENT =
  "flex min-w-0 flex-auto items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 text-[13px] whitespace-nowrap transition-colors focus-visible:ring-1 focus-visible:outline-none max-md:min-h-10 max-md:text-sm";

function segmentLook(on: boolean): string {
  if (on) {
    return `${SEGMENT} bg-accent text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]`;
  }
  return `${SEGMENT} text-muted-foreground hover:text-foreground`;
}

export { segmentLook };
