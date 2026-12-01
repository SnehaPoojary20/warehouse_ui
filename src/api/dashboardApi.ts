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
  utilization_percent: number;
  total_quantity: number;
  pallets: Array<{
    id: number;
    pallet_number: string;
    barcode: string;
    product_name: string;
    quantity: number;
    location: string | null;
    loaded_by: string | null;
    loaded_at: string;
  }>;
};

export async function getDashboard(): Promise<DashboardData> {
  const response = await api.get<BackendDashboard>(
    "/api/dashboard/occupancy/"
  );
  const data = response.data;

  return {
    current: {
      occupiedCount: data.current.occupied_count,
      freeCount: data.current.free_count,
      totalCapacity: data.current.total_capacity,
    },
    history: data.history.map((snapshot) => ({
      date: snapshot.date,
      occupiedCount: snapshot.occupied_count,
      freeCount: snapshot.free_count,
      totalCapacity: snapshot.total_capacity,
    })),
    utilizationPercent: data.utilization_percent,
    totalQuantity: data.total_quantity,
    pallets: data.pallets.map((pallet) => ({
      id: pallet.id,
      palletNumber: pallet.pallet_number,
      barcode: pallet.barcode,
      productName: pallet.product_name,
      quantity: pallet.quantity,
      location: pallet.location,
      loadedBy: pallet.loaded_by,
      loadedAt: pallet.loaded_at,
    })),
  };
}