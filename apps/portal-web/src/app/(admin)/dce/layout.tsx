import AdminLayout from "@/app/(admin)/(layout)";
import { DceLeftbar } from "@/app/(admin)/dce/dce-leftbar";

export const dynamic = "force-dynamic";
interface AppLayoutLayoutProps {
  children: React.ReactNode;
}

export default function DceLayout({ children }: AppLayoutLayoutProps) {
  return <AdminLayout leftbar={<DceLeftbar />}>{children}</AdminLayout>;
}
