"use client";

import DataTable, { type Column } from "@/components/table/DataTable";
import Badge from "@/components/ui/Badge";
import { contracts, type Contract } from "@/lib/data/maintenance";
import { money, dateAU } from "@/lib/format";

const columns: Column<Contract>[] = [
  { key: "ref", head: "Ref" },
  { key: "customer", head: "Customer" },
  { key: "type", head: "Type" },
  { key: "frequency", head: "Frequency" },
  { key: "visitsPerYear", head: "Visits/yr", num: true },
  { key: "value", head: "Annual value", num: true, render: (v) => money(v as number) },
  { key: "expiryDate", head: "Expiry", render: (v) => dateAU(v as string) },
  { key: "status", head: "Status", render: (v) => <Badge status={v as string} /> },
];

export default function ContractsPage() {
  return (
    <DataTable<Contract>
      title="Contracts"
      fetcher={async () => contracts()}
      columns={columns}
      filter={{ key: "status", label: "status", values: ["Active", "Expiring", "Expired"] }}
      perPage={10}
    />
  );
}
