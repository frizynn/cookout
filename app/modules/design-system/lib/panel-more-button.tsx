import { DotsIcon } from "./dots-icon.tsx";
import { PANEL_ICON } from "./panel-icon-look.ts";
import type { ReactNode } from "react";
import { Trigger } from "@radix-ui/react-dropdown-menu";
import { useCallback } from "react";
import { useTapOpen } from "./use-tap-open.ts";

interface Press {
  readonly currentTarget: unknown;
  readonly pointerType: "mouse" | "pen" | "touch";
  readonly preventDefault: () => void;
}

interface PanelMoreButtonParts {
  readonly label: string;
  readonly onMeasure: (button: unknown) => void;
  readonly onTap: () => void;
}

interface Pressed {
  readonly currentTarget: unknown;
}

export function PanelMoreButton(parts: PanelMoreButtonParts): ReactNode {
  const { onMeasure } = parts;
  const tap = useTapOpen(parts.onTap);
  const { onPointerDown } = tap;
  const handleClick = tap.onClick;
  const handlePointerDown = useCallback(
    (event: Press) => {
      onMeasure(event.currentTarget);
      onPointerDown(event);
    },
    [onMeasure, onPointerDown],
  );
  const handleKeyDown = useCallback(
    (event: Pressed) => {
      onMeasure(event.currentTarget);
    },
    [onMeasure],
  );
  return (
    <Trigger asChild>
      <button
        aria-label={parts.label}
        className={`order-1 ${PANEL_ICON}`}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        title={parts.label}
        type="button"
      >
        <DotsIcon />
      </button>
    </Trigger>
  );
}
