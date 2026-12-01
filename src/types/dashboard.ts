export type OccupancySnapshot = {
  date: string;
  occupiedCount: number;
  freeCount: number;
  totalCapacity: number;
};

export type DashboardPallet = {
  id: number;
  palletNumber: string;
  barcode: string;
  productName: string;
  quantity: number;
  location: string | null;
  loadedBy: string | null;
  loadedAt: string;
};

export type DashboardData = {
  current: {
    occupiedCount: number;
    freeCount: number;
    totalCapacity: number;
  };
  history: OccupancySnapshot[];
  utilizationPercent: number;
  totalQuantity: number;
  pallets: DashboardPallet[];
};