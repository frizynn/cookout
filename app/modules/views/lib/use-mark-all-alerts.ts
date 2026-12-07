import type { InboxAlert, OfflineAlertId } from "../../sdk/index.ts";
import { useCallback } from "react";

interface MarkingAll {
  readonly alerts: readonly InboxAlert[];
  readonly onMarkRead: (id: OfflineAlertId) => void;
}

function useMarkAllAlerts({ alerts, onMarkRead }: MarkingAll): () => void {
  return useCallback(() => {
    for (const alert of alerts) {
      onMarkRead(alert.id);
    }
  }, [alerts, onMarkRead]);
}

export { useMarkAllAlerts };
