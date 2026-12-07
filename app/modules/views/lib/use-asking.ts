import { useCallback, useMemo, useState } from "react";

interface Asking {
  readonly open: boolean;
  readonly onAsk: () => void;
  readonly onCancel: () => void;
}

function useAsking(): Asking {
  const [open, setOpen] = useState(false);
  const onAsk = useCallback(() => {
    setOpen(true);
  }, []);
  const onCancel = useCallback(() => {
    setOpen(false);
  }, []);
  return useMemo(() => ({ onAsk, onCancel, open }), [onAsk, onCancel, open]);
}

export { useAsking };
