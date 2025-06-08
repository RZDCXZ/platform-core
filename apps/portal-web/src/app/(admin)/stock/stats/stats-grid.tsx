"use client";

import dayjs from "@/dayjs-config";

import { StatsCard } from "./stats-card";
import { useStockStats } from "./use-stock-stats";

function StatsGrid() {
  const itemColors = {
    availableStock: "#3393FF",
    toBeDestroyed: "#FFBE71",
    destroyed: "#8ED077",
    toBeReceived: "#AF71FF",
    abnormalShipped: "#68D0C4",
    toBeShipped: "#FA5D6F",
    refundOnly: "#6DB4E8",
    usedAfterDestroyed: "#F292CC",
  };
  const { stats: data, latestState } = useStockStats();
  const yesterday = dayjs().subtract(1, "day");
  const yesterdayData = data.find((t) =>
    dayjs(t.cutoffTime).isSame(yesterday, "day"),
  );

  return (
    <div className="flex flex-wrap gap-6">
      <StatsCard
        id="availableStock"
        latest={latestState?.availableStock || 0}
        primaryColor={itemColors.availableStock}
        title="可销售数量"
        trend={data.map((t) => ({
          date: dayjs(t.cutoffTime).format("YYYY-MM-DD"),
          total: t.availableStock,
        }))}
        yesterdayTitle="昨日可销售"
        yesterdayTotal={yesterdayData?.availableStock || 0}
      />

      <StatsCard
        id="toBeDestroyed"
        latest={latestState?.toBeDestroyed || 0}
        primaryColor={itemColors.toBeDestroyed}
        title="待销毁数量"
        trend={data.map((t) => ({
          date: dayjs(t.cutoffTime).format("YYYY-MM-DD"),
          total: t.toBeDestroyed,
        }))}
        yesterdayTitle="昨日待销毁"
        yesterdayTotal={yesterdayData?.toBeDestroyed || 0}
      />

      <StatsCard
        id="destroyed"
        latest={latestState?.destroyed || 0}
        primaryColor={itemColors.destroyed}
        title="已销毁数量"
        trend={data.map((t) => ({
          date: dayjs(t.cutoffTime).format("YYYY-MM-DD"),
          total: t.destroyed,
        }))}
        yesterdayTitle="昨日已销毁"
        yesterdayTotal={yesterdayData?.destroyed || 0}
      />

      <StatsCard
        id="toBeReceived"
        latest={latestState?.toBeReceived || 0}
        primaryColor={itemColors.toBeReceived}
        title="待收货数量"
        trend={data.map((t) => ({
          date: dayjs(t.cutoffTime).format("YYYY-MM-DD"),
          total: t.toBeReceived,
        }))}
        yesterdayTitle="昨日待收货"
        yesterdayTotal={yesterdayData?.toBeReceived || 0}
      />

      <StatsCard
        id="abnormalShipped"
        latest={latestState?.abnormalShipped || 0}
        primaryColor={itemColors.abnormalShipped}
        title="异常出货数量"
        trend={data.map((t) => ({
          date: dayjs(t.cutoffTime).format("YYYY-MM-DD"),
          total: t.abnormalShipped,
        }))}
        yesterdayTitle="昨日异常出货"
        yesterdayTotal={yesterdayData?.abnormalShipped || 0}
      />

      <StatsCard
        id="toBeShipped"
        latest={latestState?.toBeShipped || 0}
        primaryColor={itemColors.toBeShipped}
        title="待发货数量"
        trend={data.map((t) => ({
          date: dayjs(t.cutoffTime).format("YYYY-MM-DD"),
          total: t.toBeShipped,
        }))}
        yesterdayTitle="昨日待发货"
        yesterdayTotal={yesterdayData?.toBeShipped || 0}
      />

      <StatsCard
        id="refundOnly"
        latest={latestState?.refundOnly || 0}
        primaryColor={itemColors.refundOnly}
        title="仅退款数量"
        trend={data.map((t) => ({
          date: dayjs(t.cutoffTime).format("YYYY-MM-DD"),
          total: t.refundOnly,
        }))}
        yesterdayTitle="昨日仅退款"
        yesterdayTotal={yesterdayData?.refundOnly || 0}
      />

      <StatsCard
        id="usedAfterDestroyed"
        latest={latestState?.usedAfterDestroyed || 0}
        primaryColor={itemColors.usedAfterDestroyed}
        title="销毁后仍在使用数量"
        trend={data.map((t) => ({
          date: dayjs(t.cutoffTime).format("YYYY-MM-DD"),
          total: t.usedAfterDestroyed,
        }))}
        yesterdayTitle="昨日销毁后仍在使用"
        yesterdayTotal={yesterdayData?.usedAfterDestroyed || 0}
      />
    </div>
  );
}

export default StatsGrid;
