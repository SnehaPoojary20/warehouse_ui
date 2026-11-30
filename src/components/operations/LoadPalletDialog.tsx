import { useState, type FormEvent } from "react";

import { loadPallet } from "../../api/warehouseApi";
import { getApiErrorMessage } from "../../api/client";
import type { WarehouseLocation } from "../../types/warehouse";
import Alert from "../common/Alert";
import Button from "../common/Button";
import Input from "../common/Input";
import Modal from "../common/Modal";
import "./LoadPalletDialog.css";

type LoadPalletDialogProps = {
  locations: WarehouseLocation[];
  onClose: () => void;
  onSuccess: () => void;
};

export default function LoadPalletDialog({
  locations,
  onClose,
  onSuccess,
}: LoadPalletDialogProps) {
  const availableLocations = locations.filter(
    (location) => !location.isTransferPoint && !location.isOccupied
  );

  const [form, setForm] = useState({
    palletNumber: "",
    barcode: "",
    productName: "",
    quantity: "1",
    destinationLocation: availableLocations[0]?.code ?? "",
  });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field: string, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await loadPallet({
        palletNumber: form.palletNumber,
        barcode: form.barcode,
        productName: form.productName,
        quantity: Number(form.quantity),
        destinationLocation: form.destinationLocation,
      });

      onSuccess();
      onClose();
    } catch (caughtError) {
      setError(getApiErrorMessage(caughtError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal title="Load pallet" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        {error ? <Alert tone="error">{error}</Alert> : null}

        <Input
          label="Pallet number"
          value={form.palletNumber}
          onChange={(event) =>
            updateField("palletNumber", event.target.value)
          }
          required
        />

        <Input
          label="Barcode"
          value={form.barcode}
          onChange={(event) => updateField("barcode", event.target.value)}
          required
        />

        <Input
          label="Product name"
          value={form.productName}
          onChange={(event) =>
            updateField("productName", event.target.value)
          }
          required
        />

        <Input
          label="Quantity"
          type="number"
          min={1}
          value={form.quantity}
          onChange={(event) => updateField("quantity", event.target.value)}
          required
        />

        <label className="field">
          <span>Destination storage location</span>
          <select
            value={form.destinationLocation}
            onChange={(event) =>
              updateField("destinationLocation", event.target.value)
            }
            required
          >
            {availableLocations.map((location) => (
              <option key={location.code} value={location.code}>
                {location.code}
              </option>
            ))}
          </select>
        </label>

        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Loading…" : "Load pallet"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}