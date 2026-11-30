import api from "./client";
import type {
  LoadPalletPayload,
  WarehouseLocation,
} from "../types/warehouse";

type BackendLocation = {
  code: string;
  row: number;
  column: string;
  is_transfer_point: boolean;
  is_occupied: boolean;
  pallet: {
    id: number;
    pallet_number: string;
    barcode: string;
    product_name: string;
    quantity: number;
  } | null;
};

function mapLocation(location: BackendLocation): WarehouseLocation {
  return {
    code: location.code,
    row: location.row,
    column: location.column,
    isTransferPoint: location.is_transfer_point,
    isOccupied: location.is_occupied,
    pallet: location.pallet
      ? {
          id: location.pallet.id,
          palletNumber: location.pallet.pallet_number,
          barcode: location.pallet.barcode,
          productName: location.pallet.product_name,
          quantity: location.pallet.quantity,
        }
      : null,
  };
}

export async function getWarehouseMap(): Promise<WarehouseLocation[]> {
  const response = await api.get<{ locations: BackendLocation[] }>(
    "/api/warehouse/map/"
  );

  return response.data.locations.map(mapLocation);
}

export async function loadPallet(payload: LoadPalletPayload) {
  const response = await api.post("/api/operations/load/", {
    pallet_number: payload.palletNumber,
    barcode: payload.barcode,
    product_name: payload.productName,
    quantity: payload.quantity,
    destination_location: payload.destinationLocation,
  });

  return response.data;
}

export async function unloadPallet(locationCode: string) {
  const response = await api.post("/api/operations/unload/", {
    location: locationCode,
  });

  return response.data;
}