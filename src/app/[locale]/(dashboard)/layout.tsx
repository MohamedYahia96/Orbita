import { redirect } from "next/navigation";
import { findCurrentUser } from "@/lib/current-user";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const user = await findCurrentUser();

  if (!user) {
    redirect(`/${locale}/login?next=/${locale}/overview`);
  }

  return <DashboardShell>{children}</DashboardShell>;
}
