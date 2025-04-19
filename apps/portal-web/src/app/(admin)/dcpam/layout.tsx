import AdminLayout from '@/app/(admin)/(layout)';

import { DcpamLeftbar } from './dcpam-leftbar';

export const dynamic = 'force-dynamic';

interface AppLayoutLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutLayoutProps) {
  return <AdminLayout leftbar={<DcpamLeftbar />}>{children}</AdminLayout>;
}
