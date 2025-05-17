"use client";

import { cn } from "@repo/ui/helpers";

import { CheckboxList } from "@/components/checkbox-list";
import { Card, CardContent } from "@/components/ui/card";

import { StockStatsTextFilter } from "./stock-stats.text-filter";
import { useStockStats } from "./use-stock-stats";

function StockStatsSearchBar() {
  const {
    setValue,
    resellers,
    reset,
    watch,
    handleSearch,
    sellers,
    series,
    mfrs,
  } = useStockStats();

  const hasValue = Object.values(watch()).some((val) => val.length > 0);
  return (
    <Card className="px-6 py-3">
      <CardContent className="!p-0">
        <form className="flex gap-2">
          <div
            className={cn(
              "flex h-10 items-center whitespace-nowrap rounded-lg px-4 py-2 text-[14px]",
              {
                "bg-[#2962FF26]": hasValue,
                "bg-[#0000000D]": !hasValue,
                "cursor-pointer": hasValue,
                "not-allowed": !hasValue,
              },
            )}
            onClick={() => {
              if (hasValue) {
                reset();
                void handleSearch();
              }
            }}
          >
            清除全部
          </div>
          <StockStatsTextFilter
            label="生产批次"
            onChange={(val) => {
              setValue("lotNo", val);
              void handleSearch();
            }}
            value={watch("lotNo")}
          />
          <CheckboxList
            label="销售渠道"
            labelProp="sellerName"
            onChange={(value) => {
              setValue("sellerNo", value.map(String));
              void handleSearch();
            }}
            options={sellers}
            value={watch("sellerNo")}
            valueProp="sellerNo"
          />
          <CheckboxList
            label="产品系列"
            labelProp="seriesName"
            onChange={(value) => {
              setValue("seriesNo", value.map(String));
              void handleSearch();
            }}
            options={series}
            value={watch("seriesNo")}
            valueProp="seriesNo"
          />
          <CheckboxList
            label="制造商"
            labelProp="mfrName"
            onChange={(value) => {
              setValue("mfrNo", value.map(String));
              void handleSearch();
            }}
            options={mfrs}
            value={watch("mfrNo")}
            valueProp="mfrNo"
          />

          <StockStatsTextFilter
            label="SKU"
            onChange={(val) => {
              setValue("sku", val);
              void handleSearch();
            }}
            value={watch("sku")}
          />
          <CheckboxList
            label="经销商"
            labelProp="name"
            onChange={(value) => {
              setValue("reseller", value);
              void handleSearch();
            }}
            options={resellers}
            value={watch("reseller")}
            valueProp="id"
          />
        </form>
      </CardContent>
    </Card>
  );
}

export default StockStatsSearchBar;
