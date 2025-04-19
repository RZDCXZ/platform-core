'use client';

import { Button } from '@repo/ui/button';
import { Card, CardBody } from '@repo/ui/cards';
import { Globe2, Eye } from '@repo/ui/icons';
import dynamic from 'next/dynamic';

import { LoadingEffect } from '@/components/loading-effect';

const TopCountryChart = dynamic(
  () => import('./top-country-chart').then((d) => d.DashboardTopCountryChart),
  {
    ssr: false,
    loading: () => <LoadingEffect className="m-5" height={290} />,
  },
);

function DashboardTopCountry() {
  return (
    <Card className="bg-base-100">
      <CardBody className="gap-0 p-0">
        <div className="flex items-center gap-3 px-5 pt-5">
          <Globe2 className="text-base-content/80" size={16} />
          <span className="grow font-medium">Top Countries (% in Sales)</span>
          <Button
            className="bg-base-content/5"
            color="ghost"
            size="sm"
            startIcon={<Eye size={16} />}
          >
            Overview
          </Button>
        </div>
        <div className="mb-3 me-5">
          <TopCountryChart />
        </div>
      </CardBody>
    </Card>
  );
}

export { DashboardTopCountry };
