import { HostedMissing } from "./hosted-missing.tsx";
import { HostedSkillDetail } from "./hosted-skill-detail.tsx";
import { HostedSkillLists } from "./hosted-skill-lists.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

const TEXT = { what: "its skills" } as const;

interface HostedSkillsViewProps {
  readonly view: HostedView;
}

function detailShown(view: HostedView): boolean {
  const { drafting, file } = view.state;
  if (drafting === "skill") {
    return true;
  }
  if (file === null) {
    return false;
  }
  return file.of === "skill";
}

function detailKey(view: HostedView): string {
  const { changed, file } = view.state;
  if (file === null) {
    return String(changed);
  }
  return `${String(changed)}-${file.name}-${file.version}`;
}

export function HostedSkillsView(props: HostedSkillsViewProps): ReactNode {
  const { view } = props;
  const { skills } = view;
  if (skills === null) {
    return view.state.loaded && <HostedMissing what={TEXT.what} />;
  }
  if (detailShown(view)) {
    return <HostedSkillDetail key={detailKey(view)} skills={skills} view={view} />;
  }
  return <HostedSkillLists skills={skills} view={view} />;
}
