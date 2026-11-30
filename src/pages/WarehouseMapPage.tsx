import { useState } from "react";

import { useAuth } from "../context/AuthContext";
import { useWarehouseMap } from "../hooks/useWarehouseMap";
import { unloadPallet } from "../api/warehouseApi";
import { getApiErrorMessage } from "../api/client";
import WarehouseMap from "../components/warehouse/WarehouseMap";
import PalletDetailsPanel from "../components/warehouse/PalletDetailsPanel";
import LoadPalletDialog from "../components/operations/LoadPalletDialog";
import UnloadPalletDialog from "../components/operations/UnloadPalletDialog";
import Alert from "../components/common/Alert";
import Button from "../components/common/Button";
import Loader from "../components/common/Loader";
import type { WarehouseLocation } from "../types/warehouse";
import "./WarehouseMapPage.css";

export default function WarehouseMapPage() {
  const { user } = useAuth();
  const { locations, isLoading, error, lastSyncedAt, refresh } =
    useWarehouseMap();

  const [selectedLocation, setSelectedLocation] =
    useState<WarehouseLocation | null>(null);
  const [isLoadDialogOpen, setIsLoadDialogOpen] = useState(false);
  const [isUnloadDialogOpen, setIsUnloadDialogOpen] = useState(false);
  const [operationError, setOperationError] = useState<string | null>(null);

  const canOperate =
    user?.role === "TECHNICIAN" || user?.role === "ADMIN";

  async function handleUnload() {
    if (!selectedLocation?.pallet) {
      return;
    }

    setOperationError(null);

    try {
      await unloadPallet(selectedLocation.code);
      await refresh();
      setSelectedLocation(null);
    } catch (caughtError) {
      setOperationError(getApiErrorMessage(caughtError));
    }
  }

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
          <Button type="button" onClick={() => setIsLoadDialogOpen(true)}>
            Load pallet
          </Button>
        ) : null}
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {operationError ? (
        <Alert tone="error">{operationError}</Alert>
      ) : null}

      <div className="warehouse-layout">
        <WarehouseMap
          locations={locations}
          selectedCode={selectedLocation?.code ?? null}
          onSelectLocation={setSelectedLocation}
        />

        <PalletDetailsPanel location={selectedLocation} />
      </div>

      {canOperate && selectedLocation?.pallet ? (
        <div className="operation-actions">
          <Button
            type="button"
            variant="danger"
            onClick={() => setIsUnloadDialogOpen(true)}
          >
            Unload pallet
          </Button>
        </div>
      ) : null}

      {isLoadDialogOpen ? (
        <LoadPalletDialog
          locations={locations}
          onClose={() => setIsLoadDialogOpen(false)}
          onSuccess={refresh}
        />
      ) : null}

      {isUnloadDialogOpen && selectedLocation?.pallet ? (
        <UnloadPalletDialog
          location={selectedLocation}
          onClose={() => setIsUnloadDialogOpen(false)}
          onSuccess={refresh}
        />
      ) : null}
    </div>
  );
}