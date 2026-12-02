import { DANGER_BUTTON, PRIMARY_BUTTON, QUIET_BUTTON, SECONDARY_BUTTON } from "./button-look.ts";
import type { ButtonParts } from "./parts.ts";
import type { ReactNode } from "react";
import { menuIcon } from "./menu-icons.ts";
import { useCallback } from "react";
import { useFocusOnOpen } from "./focus-on-open.ts";
import { useKeptFocus } from "./use-kept-focus.ts";

type ButtonTone = "solid" | "secondary" | "quiet" | "destructive" | "outlined-destructive";

const LOOKS: Readonly<Record<ButtonTone, string>> = {
  destructive: `self-start ${DANGER_BUTTON} aria-disabled:opacity-50`,
  "outlined-destructive": `self-start ${DANGER_BUTTON} aria-disabled:opacity-50`,
  quiet: `self-start ${QUIET_BUTTON} aria-disabled:opacity-50`,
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
