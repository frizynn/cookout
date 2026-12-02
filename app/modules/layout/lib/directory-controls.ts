import type { IdentityKind } from "../../sdk/index.ts";

type KindChoice = "all" | IdentityKind | "mine";

interface DirectoryState {
  readonly identityFilter: string;
  readonly identityKind: KindChoice;
  readonly showDeactivated: boolean;
}

interface DirectoryControls {
  readonly filterIdentities: (text: string) => void;
  readonly showKind: (kind: KindChoice) => void;
  readonly toggleDeactivated: () => void;
}

interface DirectoryOf {
  readonly publish: (next: Partial<DirectoryState>) => void;
  readonly snapshot: () => DirectoryState;
}

function directoryControls({ publish, snapshot }: DirectoryOf): DirectoryControls {
  return {
    filterIdentities: (identityFilter) => {
      publish({ identityFilter });
    },
    showKind: (identityKind) => {
      publish({ identityKind });
    },
    toggleDeactivated: () => {
      publish({ showDeactivated: !snapshot().showDeactivated });
    },
  };
}

export { type DirectoryControls, type KindChoice, directoryControls };
