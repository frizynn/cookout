interface ComposerImage {
  readonly key: number;
  readonly name: string;
  readonly preview: string;
}

interface ComposerImages {
  readonly label: string;
  readonly attach: string;
  readonly list: readonly ComposerImage[];
  readonly removeLabel: (name: string) => string;
  readonly onAdd: (files: readonly File[]) => void;
  readonly onRemove: (key: number) => void;
}

export type { ComposerImage, ComposerImages };
