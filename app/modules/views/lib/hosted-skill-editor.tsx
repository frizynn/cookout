import { EditorArea, LiveForm } from "../../design-system/agent-page.tsx";
import { FormLine } from "../../design-system/layout.tsx";
import type { HostedOwnSkill } from "../../agent-sessions/hosted-agents.ts";
import { HostedSkillScope } from "./hosted-skill-scope.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = {
  create: "Skill propia nueva",
  edit: (slug: string) => `Editar ${slug}`,
  save: "Guardar",
  slug: "Nombre corto: minúsculas, números y guiones",
  text: "SKILL.md",
} as const;

interface HostedSkillEditorProps {
  readonly view: HostedView;
  readonly opened: { readonly slug: string; readonly text: string } | null;
  readonly own: HostedOwnSkill | null;
}

function labelOf(own: HostedOwnSkill | null): string {
  if (own === null) {
    return TEXT.create;
  }
  return TEXT.edit(own.slug);
}

function textOf(opened: { readonly text: string } | null): string {
  if (opened === null) {
    return "";
  }
  return opened.text;
}

export function HostedSkillEditor(props: HostedSkillEditorProps): ReactNode {
  const { opened, own, view } = props;
  const { store } = view;
  const handleSubmit = useCallback(
    (values: Readonly<Record<string, string>>) => {
      store.change({ action: "skill-create", fields: { text: values["text"] ?? "" }, target: values["slug"] ?? "" });
    },
    [store],
  );
  return (
    <>
      {own !== null && <HostedSkillScope skill={own} view={view} />}
      <LiveForm
        busy={view.state.busy}
        fresh={own === null}
        label={labelOf(own)}
        onSubmit={handleSubmit}
        submit={TEXT.save}
      >
        {own === null && <FormLine label={TEXT.slug} name="slug" required value="" />}
        {own !== null && <input name="slug" type="hidden" value={own.slug} />}
        <EditorArea label={TEXT.text} name="text" value={textOf(opened)} />
      </LiveForm>
    </>
  );
}
