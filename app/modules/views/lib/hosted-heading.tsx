import { HeadingLink, HeadingTools, NavHeading } from "../../design-system/layout.tsx";
import { Pill } from "../../design-system/content.tsx";
import type { ReactNode } from "react";

const TEXT = { create: "New bot" } as const;

interface HostedHeadingProps {
  readonly label: string;
  readonly count: number;
  readonly newHref: string | null;
}

export function HostedHeading(props: HostedHeadingProps): ReactNode {
  const { count, newHref } = props;
  return (
    <NavHeading label={props.label}>
      <HeadingTools>
        <Pill count={count} label={`${String(count)} bots`} tone="quiet" />
        {newHref !== null && <HeadingLink href={newHref} label={TEXT.create} />}
      </HeadingTools>
    </NavHeading>
  );
}
