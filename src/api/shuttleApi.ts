import api from "./client";
import type { Shuttle } from "../types/shuttle";

type BackendShuttle = {
  identifier: string;
  status: string;
  battery_percentage: number;
};

export async function getShuttle(): Promise<Shuttle> {
  const response = await api.get<BackendShuttle>("/api/shuttle/");

  return {
    identifier: response.data.identifier,
    status: response.data.status,
    batteryPercentage: response.data.battery_percentage,
  };
}