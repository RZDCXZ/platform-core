'use client';

import AdminLayout from '@/app/(admin)/(layout)';

import { CdccLeftbar } from './cdcc-leftbar';

interface AppLayoutLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutLayoutProps) {
  return <AdminLayout leftbar={<CdccLeftbar />}>{children}</AdminLayout>;
}
