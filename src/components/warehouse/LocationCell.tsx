import type { WarehouseLocation } from "../../types/warehouse";
import "./LocationCell.css";

type LocationCellProps = {
  location: WarehouseLocation;
  isSelected: boolean;
  onSelect: () => void;
};

export default function LocationCell({
  location,
  isSelected,
  onSelect,
}: LocationCellProps) {
  const state = location.isTransferPoint
    ? "transfer"
    : location.isOccupied
      ? "occupied"
      : "free";

  return (
    <button
      type="button"
      className={`location-cell ${state} ${
        isSelected ? "selected" : ""
      }`}
      onClick={onSelect}
      aria-label={`${location.code}: ${
        location.isTransferPoint
          ? "transfer point"
          : location.isOccupied
            ? "occupied"
            : "free"
      }`}
    >
      <span className="location-code">{location.code}</span>
      <span className="location-state">
        {location.isTransferPoint
          ? "Transfer"
          : location.isOccupied
            ? "Occupied"
            : "Free"}
      </span>
    </button>
  );
}