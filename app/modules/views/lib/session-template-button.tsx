import type { ReactNode } from "react";
import { useCallback } from "react";

interface SessionTemplateButtonProps {
  readonly name: string;
  readonly description: string;
  readonly busy: boolean;
  readonly onPick: (name: string) => void;
}

export function SessionTemplateButton(props: SessionTemplateButtonProps): ReactNode {
  const { name, onPick } = props;
  const handleClick = useCallback(() => {
    onPick(name);
  }, [name, onPick]);
  return (
    <button
      className="flex w-full flex-col items-start gap-[1px] rounded-[8px] px-[8px] py-[6px] text-left hover:bg-hover disabled:opacity-60"
      disabled={props.busy}
      onClick={handleClick}
      type="button"
    >
      <span className="text-[13px] font-medium">{name}</span>
      <span className="line-clamp-2 text-[12px] text-muted-foreground">{props.description}</span>
    </button>
  );
}
