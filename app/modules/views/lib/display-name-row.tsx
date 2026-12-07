import type { DisplayNameDraft } from "../../composer/index.ts";
import { DisplayNameShown } from "./display-name-shown.tsx";
import { InlineEdit } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { useInPlace } from "./use-in-place.ts";
import { useInlineDraft } from "./use-inline-draft.ts";

const NAME_LIMIT = 80;

const TEXT = { edit: "Edit display name", label: "Your display name" } as const;

interface DisplayNameRowProps {
  readonly draft: DisplayNameDraft;
  readonly handle: string;
  readonly saved: string | null;
}

export function DisplayNameRow(props: DisplayNameRowProps): ReactNode {
  const place = useInPlace(props.draft);
  const field = useInlineDraft({
    draft: props.draft,
    label: TEXT.label,
    pencil: TEXT.edit,
    place,
    saved: props.saved,
    what: "display name",
  });
  const handleOpen = place.onOpen;
  if (field === null) {
    return <DisplayNameShown edit={TEXT.edit} handle={props.handle} onEdit={handleOpen} saved={props.saved} />;
  }
  const handleCancel = field.onCancel;
  const handleEdit = field.onEdit;
  const handleSubmit = field.onSubmit;
  return (
    <InlineEdit
      error={field.error}
      label={field.label}
      limit={NAME_LIMIT}
      look="note"
      multiline={false}
      onCancel={handleCancel}
      onEdit={handleEdit}
      onSubmit={handleSubmit}
      saving={field.saving}
      value={field.value}
    />
  );
}
