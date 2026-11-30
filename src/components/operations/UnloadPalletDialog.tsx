import { useState } from "react";

import { unloadPallet } from "../../api/warehouseApi";
import { getApiErrorMessage } from "../../api/client";
import type { WarehouseLocation } from "../../types/warehouse";
import Alert from "../common/Alert";
import Button from "../common/Button";
import Modal from "../common/Modal";
import "./UnloadPalletDialog.css";

type UnloadPalletDialogProps = {
  location: WarehouseLocation;
  onClose: () => void;
  onSuccess: () => void;
};

export default function UnloadPalletDialog({
  location,
  onClose,
  onSuccess,
}: UnloadPalletDialogProps) {
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleUnload() {
    setError(null);
    setIsSubmitting(true);

    try {
      await unloadPallet(location.code);
      onSuccess();
      onClose();
    } catch (caughtError) {
      setError(getApiErrorMessage(caughtError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal title="Unload pallet" onClose={onClose}>
      {error ? <Alert tone="error">{error}</Alert> : null}

      <p>
        Unload <strong>{location.pallet?.palletNumber}</strong> from{" "}
        <strong>{location.code}</strong>? The pallet will leave warehouse stock.
      </p>

      <div className="modal-actions">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>

        <Button
          type="button"
          variant="danger"
          onClick={handleUnload}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Unloading…" : "Unload pallet"}
        </Button>
      </div>
    </Modal>
  );
}