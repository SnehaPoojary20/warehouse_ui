import api from "./client";
import type { DashboardData } from "../types/dashboard";

type BackendDashboard = {
  current: {
    occupied_count: number;
    free_count: number;
    total_capacity: number;
  };
  history: Array<{
    date: string;
    occupied_count: number;
    free_count: number;
    total_capacity: number;
  }>;
};

export async function getDashboard(): Promise<DashboardData> {
  const response = await api.get<BackendDashboard>(
    "/api/dashboard/occupancy/"
  );

  return {
    current: {
      occupiedCount: response.data.current.occupied_count,
      freeCount: response.data.current.free_count,
      totalCapacity: response.data.current.total_capacity,
    },
    history: response.data.history.map((snapshot) => ({
      date: snapshot.date,
      occupiedCount: snapshot.occupied_count,
      freeCount: snapshot.free_count,
      totalCapacity: snapshot.total_capacity,
    })),
  };
}