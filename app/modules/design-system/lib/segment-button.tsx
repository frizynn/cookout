import type { ReactNode } from "react";
import { segmentLook } from "./segment-look.ts";
import { useCallback } from "react";

interface SegmentButtonParts {
  readonly label: string;
  readonly value: string;
  readonly pressed: boolean;
  readonly onPress: (value: string) => void;
  readonly children?: ReactNode;
}

export function SegmentButton(parts: SegmentButtonParts): ReactNode {
  const { onPress, value } = parts;
  const handleClick = useCallback(() => {
    onPress(value);
  }, [onPress, value]);
  return (
    <button aria-pressed={parts.pressed} className={segmentLook(parts.pressed)} onClick={handleClick} type="button">
      <span className="truncate">{parts.label}</span>
      {parts.children}
    </button>
  );
}
