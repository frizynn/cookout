import { useCallback, useState } from "react";

interface GalleryOpen {
  readonly open: boolean;
  readonly toggle: (open: boolean) => void;
}

function useGalleryOpen(): GalleryOpen {
  const [open, setOpen] = useState(false);
  const toggle = useCallback((next: boolean) => {
    setOpen(next);
  }, []);
  return { open, toggle };
}

export { useGalleryOpen };
