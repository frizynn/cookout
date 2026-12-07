interface InlineEditing {
  readonly label: string;
  readonly value: string;
  readonly saving: boolean;
  readonly error: string | null;
  readonly onEdit: (text: string) => void;
  readonly onSubmit: () => void;
  readonly onCancel: () => void;
}

interface InlineEditParts extends InlineEditing {
  readonly multiline: boolean;
  readonly limit: number;
  readonly look: "title" | "note";
}

export type { InlineEditing, InlineEditParts };
