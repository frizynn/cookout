import type { ReactNode } from "react";
import { useCallback } from "react";

interface Crumb {
  readonly label: string;
  readonly path: string;
}

interface SessionCrumbProps {
  readonly crumb: Crumb;
  readonly onOpen: (path: string, folder: boolean) => void;
}

export function SessionCrumb(props: SessionCrumbProps): ReactNode {
  const { crumb, onOpen } = props;
  const handleClick = useCallback(() => {
    onOpen(crumb.path, true);
  }, [crumb.path, onOpen]);
  return (
    <button
      className="rounded-[6px] px-[6px] py-[3px] font-mono text-[12px] text-muted-foreground after:ml-[6px] after:text-faint after:content-['/'] last:text-foreground last:after:content-none hover:bg-hover max-md:min-h-[40px]"
      onClick={handleClick}
      type="button"
    >
      {crumb.label}
    </button>
  );
}

export type { Crumb };
