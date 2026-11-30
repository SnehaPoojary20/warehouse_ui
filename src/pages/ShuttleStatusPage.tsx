import { useShuttle } from "../hooks/useShuttle";
import Alert from "../components/common/Alert";
import Loader from "../components/common/Loader";
import "./ShuttleStatusPage.css";

export default function ShuttleStatusPage() {
  const { shuttle, isLoading, error } = useShuttle();

  if (isLoading) {
    return <Loader label="Loading shuttle status…" />;
  }

  return (
    <div className="shuttle-page">
      <h1>Shuttle status</h1>

      {error ? <Alert tone="error">{error}</Alert> : null}

      {shuttle ? (
        <div className="shuttle-card">
          <h2>{shuttle.identifier}</h2>

          <div className="shuttle-row">
            <span>Status</span>
            <strong>{shuttle.status}</strong>
          </div>

          <div className="shuttle-row">
            <span>Battery</span>
            <strong>{shuttle.batteryPercentage}%</strong>
          </div>

          <div
            className="battery-bar"
            role="progressbar"
            aria-valuenow={shuttle.batteryPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="battery-fill"
              style={{ width: `${shuttle.batteryPercentage}%` }}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}