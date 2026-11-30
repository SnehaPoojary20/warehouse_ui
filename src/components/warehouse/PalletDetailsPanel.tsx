import type { WarehouseLocation } from "../../types/warehouse";
import "./PalletDetailsPanel.css";

type PalletDetailsPanelProps = {
  location: WarehouseLocation | null;
};

export default function PalletDetailsPanel({
  location,
}: PalletDetailsPanelProps) {
  if (!location) {
    return (
      <aside className="pallet-panel">
        <h2>Location details</h2>
        <p>Select a storage location to inspect its pallet.</p>
      </aside>
    );
  }

  return (
    <aside className="pallet-panel">
      <h2>Location {location.code}</h2>

      {location.isTransferPoint ? (
        <p>A1 is the transfer point. Pallets enter and leave warehouse stock here.</p>
      ) : location.pallet ? (
        <dl className="pallet-details">
          <div>
            <dt>Pallet number</dt>
            <dd>{location.pallet.palletNumber}</dd>
          </div>
          <div>
            <dt>Barcode</dt>
            <dd>{location.pallet.barcode}</dd>
          </div>
          <div>
            <dt>Product</dt>
            <dd>{location.pallet.productName}</dd>
          </div>
          <div>
            <dt>Quantity</dt>
            <dd>{location.pallet.quantity}</dd>
          </div>
        </dl>
      ) : (
        <p>This storage location is free.</p>
      )}
    </aside>
  );
}