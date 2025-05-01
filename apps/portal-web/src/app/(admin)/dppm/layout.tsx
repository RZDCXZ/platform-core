import AdminLayout from "@/app/(admin)/(layout)";

import { DppmLeftbar } from "./dppm-leftbar";

export const dynamic = "force-dynamic";

interface AppLayoutLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutLayoutProps) {
  return <AdminLayout leftbar={<DppmLeftbar />}>{children}</AdminLayout>;
}
