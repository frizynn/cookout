import type { ReactNode } from "react";

interface AgentLinkButtonParts {
  readonly onClick: () => void;
  readonly children: ReactNode;
}

export function AgentLinkButton(parts: AgentLinkButtonParts): ReactNode {
  const handleClick = parts.onClick;
  return (
    <button
      className="rounded-[6px] px-[4px] py-[2px] text-[12.5px] text-link hover:underline max-md:min-h-[44px]"
      onClick={handleClick}
      type="button"
    >
      {parts.children}
    </button>
  );
}
