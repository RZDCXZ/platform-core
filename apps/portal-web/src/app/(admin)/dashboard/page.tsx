import { type Metadata } from 'next';

import { getEcommerceDashboardData } from '@/app/(admin)/dashboard/action';
import { PageContainer } from '@/components/page-container';

import { EcommerceDashboard } from './ecommerce-dashboard';
import { EcommerceDashboardProvider } from './use-ecommerce-dashboard';

export const metadata: Metadata = {
  title: 'Dashboard - Haivivi Portal',
};

export const dynamic = 'force-dynamic';

async function EcommerceDashboardPage() {
  const { data } = await getEcommerceDashboardData();

  return (
    <PageContainer breadCrumbItems={[]} title="日活数据看板">
      {data ? (
        <EcommerceDashboardProvider data={data}>
          <EcommerceDashboard />
        </EcommerceDashboardProvider>
      ) : null}
    </PageContainer>
  );
}

export default EcommerceDashboardPage;
