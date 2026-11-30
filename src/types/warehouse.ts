export type PalletSummary = {
  id: number;
  palletNumber: string;
  barcode: string;
  productName: string;
  quantity: number;
};

export type WarehouseLocation = {
  code: string;
  row: number;
  column: string;
  isTransferPoint: boolean;
  isOccupied: boolean;
  pallet: PalletSummary | null;
};

export type LoadPalletPayload = {
  palletNumber: string;
  barcode: string;
  productName: string;
  quantity: number;
  destinationLocation: string;
};