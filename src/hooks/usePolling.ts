import { useEffect } from "react";

export function usePolling(callback: () => void, intervalMs = 4000) {
  useEffect(() => {
    const intervalId = window.setInterval(callback, intervalMs);

    return () => window.clearInterval(intervalId);
  }, [callback, intervalMs]);
}