import "./MapLegend.css";

export default function MapLegend() {
  return (
    <div className="map-legend">
      <span className="legend-item">
        <span className="legend-dot free" aria-hidden="true" />
        Free storage
      </span>

      <span className="legend-item">
        <span className="legend-dot occupied" aria-hidden="true" />
        Occupied storage
      </span>

      <span className="legend-item">
        <span className="legend-dot transfer" aria-hidden="true" />
        A1 transfer point
      </span>
    </div>
  );
}