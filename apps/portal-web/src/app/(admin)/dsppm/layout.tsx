import AdminLayout from "@/app/(admin)/(layout)";

import { DsppmLeftbar } from "./dsppm-leftbar";

export const dynamic = "force-dynamic";

interface AppLayoutLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutLayoutProps) {
  return <AdminLayout leftbar={<DsppmLeftbar />}>{children}</AdminLayout>;
}
