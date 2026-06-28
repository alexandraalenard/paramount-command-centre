import AppShell from "@/components/layout/AppShell";
import { ToastProvider } from "@/components/ui/Toast";
import { LEAVE_APP } from "@/lib/apps";

export default function LeaveLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AppShell app={LEAVE_APP}>{children}</AppShell>
    </ToastProvider>
  );
}
