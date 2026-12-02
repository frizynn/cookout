import type { Identity } from "../../sdk/index.ts";
import type { ReactNode } from "react";
import { Tag } from "../../design-system/content.tsx";
import { tagsOf } from "./identity-tag-labels.ts";

interface IdentityTagsProps {
  readonly identity: Identity;
}

export function IdentityTags(props: IdentityTagsProps): ReactNode {
  return (
    <>
      {tagsOf(props.identity).map((tag) => (
        <Tag key={tag} label={tag} />
      ))}
    </>
  );
}
