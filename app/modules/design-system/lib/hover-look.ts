const PRESS =
  "cursor-pointer transition-[background-color,border-color,color,opacity,transform] duration-150 ease-out motion-safe:active:scale-[0.97] disabled:cursor-default";

const HOVER_FILL = "enabled:hover:bg-foreground/[0.07] enabled:hover:text-foreground";

const HOVER_RAISED =
  "enabled:hover:border-foreground/20 enabled:hover:bg-[color-mix(in_srgb,var(--color-raised),var(--color-foreground)_8%)]";

const HOVER_DANGER = "enabled:hover:border-destructive/40 enabled:hover:bg-destructive/10";

const HOVER_ROW = "transition-colors duration-150 ease-out hover:bg-foreground/[0.06]";

export { HOVER_DANGER, HOVER_FILL, HOVER_RAISED, HOVER_ROW, PRESS };
