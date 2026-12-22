import type { Metadata } from "next";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { requireAdmin } from "@/services/auth-actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  const isDeveloper = session.user.role === "DEVELOPER";

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-background md:flex">
      {isDeveloper ? <AdminSidebar title="Developer Panel" showDeveloperItems /> : <AdminSidebar />}
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
