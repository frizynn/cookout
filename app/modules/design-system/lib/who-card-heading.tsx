import { InlineEdit } from "./inline-edit.tsx";
import type { InlineEditing } from "./inline-edit-parts.ts";
import type { NameEditing } from "./who-card-name-edit.tsx";
import type { ReactNode } from "react";
import { WhoCardLines } from "./who-card-lines.tsx";
import { WhoCardNameEdit } from "./who-card-name-edit.tsx";

const NAME_LIMIT = 80;

interface WhoCardHeadingParts {
  readonly title: string;
  readonly handle: string | null;
  readonly detail: string;
  readonly tags: readonly string[];
  readonly nameEdit: NameEditing | null;
  readonly nameField: InlineEditing | null;
}

export function WhoCardHeading(parts: WhoCardHeadingParts): ReactNode {
  const { nameField } = parts;
  if (nameField === null) {
    return (
      <span className="group/edit flex min-w-0 flex-1 items-start gap-[4px]">
        <WhoCardLines detail={parts.detail} handle={parts.handle} tags={parts.tags} title={parts.title} />
        <WhoCardNameEdit edit={parts.nameEdit} />
      </span>
    );
  }
  const handleCancel = nameField.onCancel;
  const handleEdit = nameField.onEdit;
  const handleSubmit = nameField.onSubmit;
  return (
    <InlineEdit
      error={nameField.error}
      label={nameField.label}
      limit={NAME_LIMIT}
      look="title"
      multiline={false}
      onCancel={handleCancel}
      onEdit={handleEdit}
      onSubmit={handleSubmit}
      saving={nameField.saving}
      value={nameField.value}
    />
  );
}
