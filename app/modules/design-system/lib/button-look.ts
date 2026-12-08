const SHAPE =
  "inline-flex items-center justify-center gap-1.5 cursor-pointer rounded-[10px] border px-[12px] py-[7px] text-[13px] leading-[1.4] whitespace-nowrap transition disabled:cursor-default disabled:opacity-50 motion-safe:active:scale-[0.97] max-md:min-h-11 max-md:px-4 max-md:text-[15px]";

export const PRIMARY_BUTTON = `${SHAPE} border-strong bg-strong font-semibold text-strong-ink hover:opacity-90`;

export const SECONDARY_BUTTON = `${SHAPE} border-border text-foreground hover:bg-hover`;

export const DANGER_BUTTON = `${SHAPE} border-border text-destructive hover:bg-destructive/10`;

export const QUIET_BUTTON = `${SHAPE} border-transparent text-muted-foreground hover:bg-hover hover:text-foreground`;
