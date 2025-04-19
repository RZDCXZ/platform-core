import type { Metadata } from 'next';

import { PageContainer } from '@/components/page-container';

import { SalesOrderNoSearch } from './sales-order-no.search';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'SN 检索 - Portal',
};

function OrderSearchPage() {
  return (
    <PageContainer
      breadCrumbItems={[{ label: 'SN 检索', active: true }]}
      className="h-full"
      title="订单号检索"
    >
      <div className="flex justify-center items-center h-full bg-base-100 rounded-[8px]">
        <div className="w-full max-w-lg mt-[-25vh]">
          <SalesOrderNoSearch />
        </div>
      </div>
    </PageContainer>
  );
}

export default OrderSearchPage;
