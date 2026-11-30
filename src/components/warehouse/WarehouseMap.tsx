import LocationCell from "./LocationCell";
import MapLegend from "./MapLegend";
import type { WarehouseLocation } from "../../types/warehouse";
import "./WarehouseMap.css";

type WarehouseMapProps = {
  locations: WarehouseLocation[];
  selectedCode: string | null;
  onSelectLocation: (location: WarehouseLocation) => void;
};

export default function WarehouseMap({
  locations,
  selectedCode,
  onSelectLocation,
}: WarehouseMapProps) {
  return (
    <section className="warehouse-map-section">
      <MapLegend />

      <div
        className="warehouse-grid"
        role="grid"
        aria-label="Warehouse floor map"
      >
        {locations.map((location) => (
          <LocationCell
            key={location.code}
            location={location}
            isSelected={location.code === selectedCode}
            onSelect={() => onSelectLocation(location)}
          />
        ))}
      </div>
    </section>
  );
}