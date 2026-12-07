import { useEffect } from "react";

function usePanelRead(read: () => void): void {
  useEffect(read, [read]);
}

export { usePanelRead };
