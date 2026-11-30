export type OccupancySnapshot = {
  date: string;
  occupiedCount: number;
  freeCount: number;
  totalCapacity: number;
};

export type DashboardData = {
  current: {
    occupiedCount: number;
    freeCount: number;
    totalCapacity: number;
  };
  history: OccupancySnapshot[];
};