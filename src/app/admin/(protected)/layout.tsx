import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/auth";
import { getUnreadAdminMessagesCount } from "@/lib/messages";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Administration", template: "%s — Admin Bois & Flamme" },
  robots: { index: false, follow: false },
};

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  const unreadMessages = await getUnreadAdminMessagesCount();
  return (
    <AdminShell
      user={{ name: session.name, email: session.email, role: session.role }}
      unreadMessages={unreadMessages}
    >
      {children}
    </AdminShell>
  );
}
