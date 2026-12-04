import type { Metadata } from "next";
import { DashboardShell } from "@/components/Dashboard/DashboardShell";
import { dashboardContent } from "@/content/dashboard";

export const metadata: Metadata = {
  title: dashboardContent.metaTitle,
};

export default function DashboardPage() {
  return <DashboardShell />;
}
