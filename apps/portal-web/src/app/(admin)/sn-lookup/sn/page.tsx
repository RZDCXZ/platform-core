import type { Metadata } from 'next';

import { PageContainer } from '@/components/page-container';

import { SnSearch } from './sn.search';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'SN 检索 - Portal',
};

function SnSearchPage() {
  return (
    <PageContainer
      breadCrumbItems={[{ label: 'SN 检索', active: true }]}
      className="h-full"
      title="SN 检索"
    >
      <div className="flex items-center justify-center h-full bg-base-100 rounded-[8px]">
        <div className="w-full max-w-lg mt-[-25vh]">
          <SnSearch />
        </div>
      </div>
    </PageContainer>
  );
}

export default SnSearchPage;
