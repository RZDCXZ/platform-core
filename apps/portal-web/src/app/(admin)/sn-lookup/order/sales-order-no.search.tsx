'use client';

import { useState } from 'react';

import { Button } from '@repo/ui/button';
import { Input } from '@repo/ui/input';

import { useSnLookup } from '@/app/(admin)/sn-lookup/use-sn-lookup';

function SalesOrderNoSearch() {
  const [salesOrderNo, setSalesOrderNo] = useState<string>('');
  const { handleHistoricalSearchSalesOrderNo } = useSnLookup();
  const [isError, setIsError] = useState(false);
  return (
    <div className="flex justify-center items-center">
      <div className="flex flex-col justify-start items-center h-8 gap-2">
        <div className="flex justify-center items-center gap-2">
          <Input
            className="lg:w-[512px] focus:!outline-0"
            onChange={(e) => {
              setIsError(false);
              setSalesOrderNo(e.target.value);
            }}
            placeholder="请输入订单号"
            showClear
            size="sm"
          />
          <Button
            color="primary"
            disabled={!salesOrderNo}
            onClick={async () => {
              try {
                await handleHistoricalSearchSalesOrderNo(salesOrderNo);
              } catch (error) {
                setIsError(true);
              }
            }}
            size="sm"
          >
            检索
          </Button>
        </div>
        {isError ? (
          <span className="text-[14px] text-error">该订单号不存在</span>
        ) : null}
      </div>
    </div>
  );
}

export { SalesOrderNoSearch };
