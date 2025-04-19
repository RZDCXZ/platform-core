import AdminLayout from "@/app/(admin)/(layout)";

import { DcpsLeftbar } from "./dcps-leftbar";

export const dynamic = "force-dynamic";

interface AppLayoutLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutLayoutProps) {
  return <AdminLayout leftbar={<DcpsLeftbar />}>{children}</AdminLayout>;
}
