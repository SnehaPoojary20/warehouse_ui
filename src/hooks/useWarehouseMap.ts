import { useCallback, useEffect, useState } from "react";

import { getWarehouseMap } from "../api/warehouseApi";
import type { WarehouseLocation } from "../types/warehouse";
import { usePolling } from "./usePolling";

export function useWarehouseMap() {
  const [locations, setLocations] = useState<WarehouseLocation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await getWarehouseMap();
      setLocations(data);
      setLastSyncedAt(new Date());
      setError(null);
    } catch {
      setError("Unable to refresh warehouse state.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  usePolling(() => {
    void refresh();
  }, 4000);

  return {
    locations,
    isLoading,
    error,
    lastSyncedAt,
    refresh,
  };
}