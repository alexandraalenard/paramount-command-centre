import { badgeClass } from "@/lib/format";

// A status pill that picks its colour from the status text.
export default function Badge({ status }: { status: string }) {
  return (
    <span className={`badge ${badgeClass(status)}`}>
      <span className="dot" />
      {status}
    </span>
  );
}
