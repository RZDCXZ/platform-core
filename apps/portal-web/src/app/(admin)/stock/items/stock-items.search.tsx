"use client";

import { lodash } from "@repo/ts-utils/lodash";
import { RotateCcw } from "lucide-react";

import { CheckboxList } from "@/components/checkbox-list";
import { Card, CardContent } from "@/components/ui/card";
import {
  deviceAbnormalStatsUiList,
  deviceStatusUiList,
  deviceStockStatusUiList,
} from "@/features/device";
import { cn } from "@/lib/utils";

import { StockItemTextFilter } from "./stock-items.text-filter";
import { useStockItem } from "./use-stock-item";

function StockItemSearchBar() {
  const { filterForm, resellers, series, reset, handleSearch, sellers, mfrs } =
    useStockItem();
  const { setValue, watch } = filterForm;
  const hasValue = Object.values(watch()).some((val) => {
    if (lodash.isArray(val)) {
      return val.length > 0;
    }
    return false;
  });

  return (
    <Card className="rounded-lg !p-0">
      <CardContent className="!p-5">
        <form className="flex flex-wrap items-center gap-3">
          <StockItemTextFilter
            label="设备 SN"
            onChange={(value) => {
              setValue("sn", value);
              void handleSearch();
            }}
            validate={(val) => /^[0-9A-Z]{16}$/.test(val) && !val.includes("=")}
            value={watch("sn")}
          />
          <CheckboxList
            label="异常状态"
            onChange={(value) => {
              setValue("abnormalStates", value);
              void handleSearch();
            }}
            options={deviceAbnormalStatsUiList}
            value={watch("abnormalStates")}
          />
          <CheckboxList
            label="销售状态"
            onChange={(value) => {
              setValue("status", value);
              void handleSearch();
            }}
            options={deviceStatusUiList}
            value={watch("status")}
          />
          <CheckboxList
            label="库存状态"
            onChange={(value) => {
              setValue("stockStatus", value);
              void handleSearch();
            }}
            options={deviceStockStatusUiList}
            value={watch("stockStatus")}
          />
          <StockItemTextFilter
            label="生产批次"
            onChange={(val) => {
              setValue("mfrWeek", val);
              void handleSearch();
            }}
            value={watch("mfrWeek")}
          />

          <CheckboxList
            label="经销商"
            labelProp="name"
            onChange={(value) => {
              setValue("stockReseller", value);
              void handleSearch();
            }}
            options={resellers}
            value={watch("stockReseller")}
            valueProp="id"
          />
          <StockItemTextFilter
            label="SKU"
            onChange={(val) => {
              setValue("sku", val);
              void handleSearch();
            }}
            value={watch("sku")}
          />
          <StockItemTextFilter
            label="订单号"
            onChange={(val) => {
              setValue("salesOrderNo", val);
              void handleSearch();
            }}
            value={watch("salesOrderNo")}
          />
          <CheckboxList
            label="产品系列"
            labelProp="seriesName"
            onChange={(value) => {
              setValue("seriesId", value);
              void handleSearch();
            }}
            options={series}
            value={watch("seriesId")}
            valueProp="id"
          />
          <CheckboxList
            label="销售渠道"
            labelProp="sellerName"
            onChange={(value) => {
              setValue("sellerId", value);
              void handleSearch();
            }}
            options={sellers}
            value={watch("sellerId")}
            valueProp="id"
          />
          <CheckboxList
            label="制造商"
            labelProp="mfrName"
            onChange={(value) => {
              setValue("mfrId", value);
              void handleSearch();
            }}
            options={mfrs}
            value={watch("mfrId")}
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

export default StockItemSearchBar;
