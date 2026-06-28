"use client";

import DataTable, { type Column } from "@/components/table/DataTable";
import { customers, type Customer } from "@/lib/data/maintenance";

const columns: Column<Customer>[] = [
  { key: "name", head: "Customer" },
  { key: "type", head: "Type" },
  { key: "abn", head: "ABN" },
  { key: "siteAddress", head: "Site" },
  { key: "contactName", head: "Contact" },
  { key: "phone", head: "Phone" },
  { key: "assets", head: "Assets", num: true, render: (v) => String((v as Customer["assets"]).reduce((s, a) => s + a.quantity, 0)) },
];

export default function MaintCustomersPage() {
  return (
    <DataTable<Customer>
      title="Customers"
      fetcher={async () => customers()}
      columns={columns}
      filter={{ key: "type", label: "type", values: ["Commercial", "Strata", "Industrial", "Data Centre"] }}
      perPage={10}
    />
  );
}
