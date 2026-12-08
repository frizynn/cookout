import { InlineEdit } from "./inline-edit.tsx";
import type { InlineEditing } from "./inline-edit-parts.ts";
import type { NameEditing } from "./who-card-name-edit.tsx";
import type { ReactNode } from "react";
import { WhoCardNameEdit } from "./who-card-name-edit.tsx";

const NAME_LIMIT = 80;

interface ProfileNameParts {
  readonly name: string;
  readonly note: string;
  readonly edit: NameEditing | null;
  readonly field: InlineEditing | null;
}

export function ProfileName(parts: ProfileNameParts): ReactNode {
  const { field } = parts;
  if (field === null) {
    return (
      <span className="group/edit flex min-w-0 flex-1 items-center gap-[4px]">
        <span className="flex min-w-0 flex-col gap-[2px]">
          <span className="truncate text-[16px] font-semibold">{parts.name}</span>
          <span className="truncate text-[12.5px] text-muted-foreground">{parts.note}</span>
        </span>
        <WhoCardNameEdit edit={parts.edit} />
      </span>
    );
  }
  const handleCancel = field.onCancel;
  const handleEdit = field.onEdit;
  const handleSubmit = field.onSubmit;
  return (
    <InlineEdit
      error={field.error}
      label={field.label}
      limit={NAME_LIMIT}
      look="title"
      multiline={false}
      onCancel={handleCancel}
      onEdit={handleEdit}
      onSubmit={handleSubmit}
      saving={field.saving}
      value={field.value}
    />
  );
}
