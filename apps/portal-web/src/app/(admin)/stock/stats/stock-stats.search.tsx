"use client";
import { RotateCcw } from "lucide-react";

import { CheckboxList } from "@/components/checkbox-list";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import { StockStatsTextFilter } from "./stock-stats.text-filter";
import { useStockStats } from "./use-stock-stats";

function StockStatsSearchBar() {
  const { filterForm, resellers, reset, handleSearch, sellers, series, mfrs } =
    useStockStats();

  const { setValue, watch } = filterForm;

  const hasValue = Object.values(watch()).some((val) => val.length > 0);
  return (
    <Card className="rounded-lg !p-0">
      <CardContent className="!p-5">
        <form className="flex flex-wrap items-center gap-3">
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
            label="设备系列"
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
          <div
            className={cn(
              "text-foreground border-border ml-auto flex h-8 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border px-3 py-2 text-xs",
            )}
            onClick={() => {
              if (hasValue) {
                reset();
                void handleSearch();
              }
            }}
          >
            <RotateCcw size={14} />
            重置
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export default StockStatsSearchBar;
