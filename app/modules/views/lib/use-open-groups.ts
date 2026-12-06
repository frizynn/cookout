import { useCallback, useState } from "react";

interface OpenGroups {
  readonly opened: ReadonlySet<string>;
  readonly onToggle: (key: string) => void;
}

function useOpenGroups(): OpenGroups {
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
  const onToggle = useCallback((key: string) => {
    setOpened((before) => {
      const next = new Set(before);
      if (!next.delete(key)) {
        next.add(key);
      }
      return next;
    });
  }, []);
  return { onToggle, opened };
}

export { type OpenGroups, useOpenGroups };
