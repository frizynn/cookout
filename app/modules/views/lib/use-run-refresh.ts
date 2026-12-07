import { useEffect, useRef } from "react";

interface RunRefresh {
  readonly working: boolean;
  readonly refresh: () => void;
}

function useRunRefresh({ refresh, working }: RunRefresh): void {
  const was = useRef(working);
  useEffect(() => {
    if (was.current && !working) {
      refresh();
    }
    was.current = working;
  }, [refresh, working]);
}

export { useRunRefresh };
