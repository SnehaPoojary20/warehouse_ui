import { useDashboard } from "../hooks/useDashboard";
import Alert from "../components/common/Alert";
import Loader from "../components/common/Loader";
import OccupancyChart from "../components/dashboard/OccupancyChart";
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

            <div className="stat-card">
              <span>Utilization</span>
              <strong>{dashboard.utilizationPercent}%</strong>
            </div>

            <div className="stat-card">
              <span>Units in stock</span>
              <strong>{dashboard.totalQuantity}</strong>
            </div>
          </div>

          <section className="history-card">
            <h2>Occupancy and free capacity, last 7 days</h2>
            <OccupancyChart history={dashboard.history} />

            <ul className="history-list" aria-label="Daily occupancy values">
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

          <section className="history-card inspection-card">
            <h2>Pallets in storage</h2>

            {dashboard.pallets.length === 0 ? (
              <p className="page-subtitle">No pallets are in the warehouse.</p>
            ) : (
              <div className="table-scroll">
                <table className="pallet-table">
                  <thead>
                    <tr>
                      <th>Location</th>
                      <th>Pallet no.</th>
                      <th>Barcode</th>
                      <th>Product</th>
                      <th>Qty</th>
                      <th>Loaded by</th>
                      <th>Loaded at</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.pallets.map((pallet) => (
                      <tr key={pallet.id}>
                        <td>{pallet.location}</td>
                        <td>{pallet.palletNumber}</td>
                        <td>{pallet.barcode}</td>
                        <td>{pallet.productName}</td>
                        <td>{pallet.quantity}</td>
                        <td>{pallet.loadedBy ?? "—"}</td>
                        <td>{new Date(pallet.loadedAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}