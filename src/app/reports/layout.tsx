import AppShell from "@/components/layout/AppShell";
import { ToastProvider } from "@/components/ui/Toast";
import { REPORTS_APP } from "@/lib/apps";

export default function ReportsLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AppShell app={REPORTS_APP}>{children}</AppShell>
    </ToastProvider>
  );
}
