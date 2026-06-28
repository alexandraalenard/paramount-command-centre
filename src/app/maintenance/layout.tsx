import AppShell from "@/components/layout/AppShell";
import { ToastProvider } from "@/components/ui/Toast";
import { MAINTENANCE_APP } from "@/lib/apps";

export default function MaintenanceLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AppShell app={MAINTENANCE_APP}>{children}</AppShell>
    </ToastProvider>
  );
}
