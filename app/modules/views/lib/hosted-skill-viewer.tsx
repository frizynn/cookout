import type { HostedView } from "./use-hosted.ts";
import { IconActionButton } from "../../design-system/controls.tsx";
import { PanelGroup } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";

const TEXT = { close: "Close the skill", label: (slug: string) => `${slug}, as its SKILL.md says` } as const;

interface HostedSkillViewerProps {
  readonly view: HostedView;
}

function isOwn(view: HostedView, slug: string): boolean {
  const { skills } = view;
  if (skills === null) {
    return false;
  }
  return skills.own.some((skill) => skill.slug === slug);
}

function readOnlyOf(view: HostedView): { readonly slug: string; readonly text: string } | null {
  const { file } = view.state;
  if (file === null) {
    return null;
  }
  if (file.of !== "skill") {
    return null;
  }
  if (isOwn(view, file.name)) {
    return null;
  }
  return { slug: file.name, text: file.text };
}

export function HostedSkillViewer(props: HostedSkillViewerProps): ReactNode {
  const { view } = props;
  const shown = readOnlyOf(view);
  const handleClose = view.store.closeFile;
  if (shown === null) {
    return null;
  }
  return (
    <PanelGroup label={TEXT.label(shown.slug)}>
      <div className="flex justify-end">
        <IconActionButton icon="dismiss" label={TEXT.close} onClick={handleClose} />
      </div>
      <pre className="max-h-[420px] overflow-auto px-[12px] pb-[12px] font-mono text-[12.5px] whitespace-pre-wrap">
        {shown.text}
      </pre>
    </PanelGroup>
  );
}
