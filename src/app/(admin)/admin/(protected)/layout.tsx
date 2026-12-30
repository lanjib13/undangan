import type { ReactNode } from "react";
import { AdminShell } from "@/components/dashboard/AdminShell";
import { requireAdminPage } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireAdminPage();
  return <AdminShell email={user.email ?? "Admin"}>{children}</AdminShell>;
}
