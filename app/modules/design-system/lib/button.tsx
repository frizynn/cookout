import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "./button-look.ts";
import type { ButtonParts } from "./parts.ts";
import type { ReactNode } from "react";
import { menuIcon } from "./menu-icons.ts";
import { useCallback } from "react";
import { useFocusOnOpen } from "./focus-on-open.ts";
import { useKeptFocus } from "./use-kept-focus.ts";

type ButtonTone = "solid" | "secondary" | "quiet" | "destructive" | "outlined-destructive";

const SHAPE =
  "self-start rounded-md border text-xs font-medium transition-opacity disabled:opacity-50 aria-disabled:opacity-50";

const LOOKS: Readonly<Record<ButtonTone, string>> = {
  destructive: `${SHAPE} border-transparent px-2 py-1 text-destructive hover:bg-destructive/10`,
  "outlined-destructive": `${SHAPE} px-3 py-1.5 text-destructive hover:bg-destructive/10`,
  quiet: `${SHAPE} border-transparent px-2 py-1 text-muted-foreground hover:bg-muted hover:text-foreground`,
  secondary: `self-start ${SECONDARY_BUTTON} aria-disabled:opacity-50`,
  solid: `self-start ${PRIMARY_BUTTON} aria-disabled:opacity-50`,
};

interface TonedButtonParts extends ButtonParts {
  readonly tone?: ButtonTone;
}

export function Button(parts: TonedButtonParts): ReactNode {
  const { onClick, unavailable } = parts;
  const tone = parts.tone ?? "secondary";
  const button = useFocusOnOpen<HTMLButtonElement>(parts.focused === true);
  const handleClick = useCallback(() => {
    if (unavailable !== true) {
      onClick();
    }
  }, [onClick, unavailable]);
  useKeptFocus(parts.disabled === true);
  return (
    <button
      className={LOOKS[tone]}
      aria-disabled={unavailable}
      data-tone={tone}
      disabled={parts.disabled}
      onClick={handleClick}
      ref={button}
      type="button"
    >
      {typeof parts.icon === "string" && menuIcon(parts.icon)}
      {parts.children}
    </button>
  );
}
