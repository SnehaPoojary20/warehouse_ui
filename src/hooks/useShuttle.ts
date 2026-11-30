import { useCallback, useEffect, useState } from "react";

import { getShuttle } from "../api/shuttleApi";
import type { Shuttle } from "../types/shuttle";

export function useShuttle() {
  const [shuttle, setShuttle] = useState<Shuttle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await getShuttle();
      setShuttle(data);
      setError(null);
    } catch {
      setError("Unable to load shuttle status.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { shuttle, isLoading, error, refresh };
}