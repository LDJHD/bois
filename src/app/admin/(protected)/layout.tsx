import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/lib/auth";
import { getUnreadAdminMessagesCount } from "@/lib/messages";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Administration", template: "%s — Admin Legna & Fiamma" },
  robots: { index: false, follow: false },
};

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const unreadMessages = await getUnreadAdminMessagesCount().catch(() => 0);
  return (
    <AdminShell
      user={{ name: session.name, email: session.email, role: session.role }}
      unreadMessages={unreadMessages}
    >
      {children}
    </AdminShell>
  );
}
