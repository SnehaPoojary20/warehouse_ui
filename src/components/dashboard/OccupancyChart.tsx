import type { OccupancySnapshot } from "../../types/dashboard";
import "./OccupancyChart.css";

const WIDTH = 420;
const HEIGHT = 240;
const LEFT = 34;
const RIGHT = 8;
const TOP = 12;
const BOTTOM = 34;

type Props = {
  history: OccupancySnapshot[];
};

// Stacked bar per day: occupied (red) + free (green) = total storage capacity.
export default function OccupancyChart({ history }: Props) {
  if (history.length === 0) {
    return <p className="chart-empty">No occupancy history yet.</p>;
  }

  const capacity = Math.max(...history.map((s) => s.totalCapacity), 1);
  const plotWidth = WIDTH - LEFT - RIGHT;
  const plotHeight = HEIGHT - TOP - BOTTOM;
  const slot = plotWidth / history.length;
  const barWidth = Math.min(slot * 0.62, 40);
  const yFor = (value: number) => TOP + plotHeight - (value / capacity) * plotHeight;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((fraction) => Math.round(capacity * fraction));

  const description =
    `Occupancy over the last ${history.length} days. ` +
    history
      .map((s) => `${s.date}: ${s.occupiedCount} occupied, ${s.freeCount} free`)
      .join("; ");

  return (
    <figure className="occupancy-chart">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={description}
        preserveAspectRatio="xMidYMid meet"
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line
              className="chart-grid"
              x1={LEFT}
              x2={WIDTH - RIGHT}
              y1={yFor(tick)}
              y2={yFor(tick)}
            />
            <text className="chart-axis" x={LEFT - 6} y={yFor(tick) + 4} textAnchor="end">
              {tick}
            </text>
          </g>
        ))}

        {history.map((snapshot, index) => {
          const x = LEFT + slot * index + (slot - barWidth) / 2;
          const occupiedTop = yFor(snapshot.occupiedCount);
          const occupiedHeight = yFor(0) - occupiedTop;
          const freeTop = yFor(snapshot.occupiedCount + snapshot.freeCount);
          const freeHeight = occupiedTop - freeTop;

          return (
            <g key={snapshot.date} className="chart-day">
              <rect
                className="chart-free"
                x={x}
                y={freeTop}
                width={barWidth}
                height={Math.max(freeHeight, 0)}
              />
              <rect
                className="chart-occupied"
                x={x}
                y={occupiedTop}
                width={barWidth}
                height={Math.max(occupiedHeight, 0)}
              />
              {occupiedHeight >= 14 ? (
                <text
                  className="chart-value"
                  x={x + barWidth / 2}
                  y={occupiedTop + occupiedHeight / 2 + 4}
                  textAnchor="middle"
                >
                  {snapshot.occupiedCount}
                </text>
              ) : null}
              {freeHeight >= 14 ? (
                <text
                  className="chart-value"
                  x={x + barWidth / 2}
                  y={freeTop + freeHeight / 2 + 4}
                  textAnchor="middle"
                >
                  {snapshot.freeCount}
                </text>
              ) : null}
              <text
                className="chart-axis"
                x={x + barWidth / 2}
                y={HEIGHT - 14}
                textAnchor="middle"
              >
                {snapshot.date.slice(5)}
              </text>
            </g>
          );
        })}
      </svg>

      <figcaption className="chart-legend">
        <span className="legend-item">
          <span className="legend-swatch occupied" aria-hidden="true" /> Occupied
        </span>
        <span className="legend-item">
          <span className="legend-swatch free" aria-hidden="true" /> Free
        </span>
        <span className="chart-note">Storage locations at the end of each day (UTC)</span>
      </figcaption>
    </figure>
  );
}