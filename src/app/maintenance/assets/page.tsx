"use client";

import DataTable, { type Column } from "@/components/table/DataTable";
import { customers } from "@/lib/data/maintenance";

interface AssetRow {
  customer: string;
  type: string;
  quantity: number;
  brand: string;
  model: string;
  location: string;
  frequency: string;
}

function assetRows(): AssetRow[] {
  return customers().flatMap((c) =>
    c.assets.map((a) => ({
      customer: c.name, type: a.type, quantity: a.quantity,
      brand: a.brand, model: a.model, location: a.location, frequency: a.frequency,
    }))
  );
}

const columns: Column<AssetRow>[] = [
  { key: "customer", head: "Customer" },
  { key: "type", head: "Asset type" },
  { key: "quantity", head: "Qty", num: true },
  { key: "brand", head: "Brand" },
  { key: "model", head: "Model" },
  { key: "location", head: "Location" },
  { key: "frequency", head: "Frequency" },
];

export default function AssetsPage() {
  return (
    <DataTable<AssetRow>
      title="Assets"
      fetcher={async () => assetRows()}
      columns={columns}
      filter={{ key: "type", label: "type", values: ["Split System", "Package Unit", "Chiller", "AHU", "VRF"] }}
      perPage={12}
    />
  );
}
