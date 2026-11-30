import { useDashboard } from "../hooks/useDashboard";
import Alert from "../components/common/Alert";
import Loader from "../components/common/Loader";
import "./AuditorDashboardPage.css";

export default function AuditorDashboardPage() {
  const { dashboard, isLoading, error } = useDashboard();

  if (isLoading) {
    return <Loader label="Loading dashboard…" />;
  }

  return (
    <div className="dashboard-page">
      <h1>Auditor dashboard</h1>

      {error ? <Alert tone="error">{error}</Alert> : null}

      {dashboard ? (
        <>
          <div className="stat-grid">
            <div className="stat-card">
              <span>Occupied</span>
              <strong>{dashboard.current.occupiedCount}</strong>
            </div>

            <div className="stat-card">
              <span>Free</span>
              <strong>{dashboard.current.freeCount}</strong>
            </div>

            <div className="stat-card">
              <span>Total capacity</span>
              <strong>{dashboard.current.totalCapacity}</strong>
            </div>
          </div>

          <section className="history-card">
            <h2>Occupancy history</h2>

            <ul className="history-list">
              {dashboard.history.map((snapshot) => (
                <li key={snapshot.date}>
                  <span>{snapshot.date}</span>
                  <span>
                    {snapshot.occupiedCount} occupied ·{" "}
                    {snapshot.freeCount} free
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : null}
    </div>
  );
}