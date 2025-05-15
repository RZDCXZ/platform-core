"use client";

import { Input } from "@repo/ui/input";
import { useState } from "react";

import { useSnLookup } from "@/app/(admin)/sn-lookup/use-sn-lookup";
import { Button } from "@/components/ui/button";

function SalesOrderNoSearch() {
  const [salesOrderNo, setSalesOrderNo] = useState<string>("");
  const { handleHistoricalSearchSalesOrderNo } = useSnLookup();
  const [isError, setIsError] = useState(false);
  return (
    <div className="flex items-center justify-center">
      <div className="flex h-8 flex-col items-center justify-start gap-2">
        <div className="flex items-center justify-center gap-2">
          <Input
            className="focus:!outline-0 lg:w-[512px]"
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
          <span className="text-error text-[14px]">该订单号不存在</span>
        ) : null}
      </div>
    </div>
  );
}

export { SalesOrderNoSearch };
