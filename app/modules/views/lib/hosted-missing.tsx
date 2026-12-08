import type { ReactNode } from "react";

const TEXT = {
  missing: (what: string) => `Not yet: this bot's engine doesn't show ${what}. It will show up here once it does.`,
} as const;

interface HostedMissingProps {
  readonly what: string;
}

export function HostedMissing(props: HostedMissingProps): ReactNode {
  return (
    <p className="rounded-[14px] border border-dashed px-[14px] py-[18px] text-center text-[13px] text-muted-foreground">
      {TEXT.missing(props.what)}
    </p>
  );
}
