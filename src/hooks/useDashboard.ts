import { useCallback, useEffect, useState } from "react";

import { getDashboard } from "../api/dashboardApi";
import type { DashboardData } from "../types/dashboard";

export function useDashboard() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await getDashboard();
      setDashboard(data);
      setError(null);
    } catch {
      setError("Unable to load dashboard data.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { dashboard, isLoading, error, refresh };
}