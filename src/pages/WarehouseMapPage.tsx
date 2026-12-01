import { useState } from "react";

import { useAuth } from "../context/AuthContext";
import { useWarehouseMap } from "../hooks/useWarehouseMap";
import WarehouseMap from "../components/warehouse/WarehouseMap";
import PalletDetailsPanel from "../components/warehouse/PalletDetailsPanel";
import LoadPalletDialog from "../components/operations/LoadPalletDialog";
import UnloadPalletDialog from "../components/operations/UnloadPalletDialog";
import Alert from "../components/common/Alert";
import Button from "../components/common/Button";
import Loader from "../components/common/Loader";
import "./WarehouseMapPage.css";

export default function WarehouseMapPage() {
  const { user } = useAuth();
  const { locations, isLoading, error, lastSyncedAt, refresh } =
    useWarehouseMap();

  // Keep only the selected code and derive the location from live data, so the
  // details panel follows changes made in this or another session.
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [isLoadDialogOpen, setIsLoadDialogOpen] = useState(false);
  const [isUnloadDialogOpen, setIsUnloadDialogOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const selectedLocation =
    locations.find((location) => location.code === selectedCode) ?? null;

  const canOperate =
    user?.role === "TECHNICIAN" || user?.role === "ADMIN";

  if (isLoading) {
    return <Loader label="Loading warehouse map…" />;
  }

  return (
    <div className="warehouse-page">
      <div className="page-header">
        <div>
          <h1>Warehouse map</h1>
          <p className="page-subtitle">
            {lastSyncedAt
              ? `Last synced ${lastSyncedAt.toLocaleTimeString()}`
              : "Waiting for first sync…"}
          </p>
        </div>

        {canOperate ? (
          <Button
            type="button"
            onClick={() => {
              setNotice(null);
              setIsLoadDialogOpen(true);
            }}
          >
            Load pallet
          </Button>
        ) : null}
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {notice ? <Alert tone="success">{notice}</Alert> : null}

      <div className="warehouse-layout">
        <WarehouseMap
          locations={locations}
          selectedCode={selectedCode}
          onSelectLocation={(location) => setSelectedCode(location.code)}
        />

        <PalletDetailsPanel location={selectedLocation} />
      </div>

      {canOperate && selectedLocation?.pallet ? (
        <div className="operation-actions">
          <Button
            type="button"
            variant="danger"
            onClick={() => {
              setNotice(null);
              setIsUnloadDialogOpen(true);
            }}
          >
            Unload pallet
          </Button>
        </div>
      ) : null}

      {isLoadDialogOpen ? (
        <LoadPalletDialog
          locations={locations}
          onClose={() => setIsLoadDialogOpen(false)}
          onSuccess={() => {
            setNotice("Pallet loaded.");
            void refresh();
          }}
        />
      ) : null}

      {isUnloadDialogOpen && selectedLocation?.pallet ? (
        <UnloadPalletDialog
          location={selectedLocation}
          onClose={() => setIsUnloadDialogOpen(false)}
          onSuccess={() => {
            setNotice(`Pallet unloaded from ${selectedLocation.code}.`);
            void refresh();
          }}
        />
      ) : null}
    </div>
  );
}