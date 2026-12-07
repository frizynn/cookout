import { FormArea, FormLine, FormSelect, OpenForm } from "../../design-system/layout.tsx";
import { useCallback, useMemo } from "react";
import type { HostedSkills } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

const TEXT = {
  add: "Sumar una skill del catálogo",
  addSubmit: "Sumar",
  create: "Skill propia nueva",
  createSubmit: "Guardar skill",
  edit: (slug: string) => `Editar ${slug}`,
  pick: "Skill",
  slug: "Nombre corto: minúsculas, números y guiones",
  text: "SKILL.md",
} as const;

const ROWS = 10;
const NONE = 0;
const NO_CHOICE = { value: "" } as const;
const NO_SKILL = { slug: "", text: "" } as const;
const EMPTY = {} as const;

interface HostedSkillFormsProps {
  readonly view: HostedView;
  readonly skills: HostedSkills;
}

function isOwn(view: HostedView, slug: string): boolean {
  const { skills } = view;
  if (skills === null) {
    return false;
  }
  return skills.own.some((skill) => skill.slug === slug);
}

function openSkill(view: HostedView): { readonly slug: string; readonly text: string } {
  const { file } = view.state;
  if (file === null) {
    return NO_SKILL;
  }
  if (file.of !== "skill" || !isOwn(view, file.name)) {
    return NO_SKILL;
  }
  return { slug: file.name, text: file.text };
}

function createLabel(slug: string): string {
  if (slug === "") {
    return TEXT.create;
  }
  return TEXT.edit(slug);
}

function firstOf(choices: readonly { readonly value: string }[]): string {
  const [first = NO_CHOICE] = choices;
  return first.value;
}

export function HostedSkillForms(props: HostedSkillFormsProps): ReactNode {
  const { skills, view } = props;
  const { store } = view;
  const handleAdd = useCallback(
    (values: Readonly<Record<string, string>>) => {
      store.change({ action: "skill-add", fields: EMPTY, target: values["slug"] ?? "" });
    },
    [store],
  );
  const handleCreate = useCallback(
    (values: Readonly<Record<string, string>>) => {
      store.change({ action: "skill-create", fields: { text: values["text"] ?? "" }, target: values["slug"] ?? "" });
    },
    [store],
  );
  const choices = useMemo(
    () => skills.available.map((skill) => ({ label: skill.title || skill.slug, value: skill.slug })),
    [skills.available],
  );
  const open = openSkill(view);
  return (
    <>
      {choices.length > NONE && (
        <OpenForm busy={view.state.busy} label={TEXT.add} onSubmit={handleAdd} submit={TEXT.addSubmit}>
          <FormSelect choices={choices} label={TEXT.pick} name="slug" value={firstOf(choices)} />
        </OpenForm>
      )}
      {(open.slug !== "" || view.state.drafting === "skill") && (
        <OpenForm
          busy={view.state.busy}
          label={createLabel(open.slug)}
          onSubmit={handleCreate}
          submit={TEXT.createSubmit}
        >
          <FormLine label={TEXT.slug} name="slug" required value={open.slug} />
          <FormArea label={TEXT.text} mono name="text" rows={ROWS} value={open.text} />
        </OpenForm>
      )}
    </>
  );
}
