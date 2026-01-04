"use client";

import dayjs from "dayjs";
import { Download } from "lucide-react";
import { useState } from "react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import { CpbTabContent } from "@/app/(admin)/cpb/overview/cpb-tab-content";
import { Spin } from "@/components/loading";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { ExportModal } from "@/components/xlsx-export-modal";
import { HourlyTimelineResult } from "@/features/daily-dashboard";

import { useHourlyTimelineExportColumns } from "./hourly-timeline-columns";
import { HourlyTimelineSearchBar } from "./hourly-timeline-search-bar";
import {
  HourlyTimelineProvider,
  useHourlyTimeline,
} from "./use-hourly-timeline";

const chartConfig: Record<
  Exclude<keyof HourlyTimelineResult, "cutoffTime">,
  { label: string; color: string; yAxis: number }
> = {
  onlineDevicesCount: {
    label: "在线设备数总数",
    color: "var(--chart-1)",
    yAxis: 0,
  },
  activatedDevicesCount: {
    label: "激活设备",
    color: "var(--chart-2)",
    yAxis: 0,
  },
  onlineRate: {
    label: "设备在线率",
    color: "var(--chart-3)",
    yAxis: 1,
  },
  totalActivatedDevices: {
    label: "总激活设备",
    color: "var(--chart-4)",
    yAxis: 0,
  },
  averageConversationRounds: {
    label: "每设备平均对话轮次",
    color: "var(--chart-5)",
    yAxis: 0,
  },
  humanInputWordsTotal: {
    label: "人类输入字数和",
    color: "var(--chart-6)",
    yAxis: 0,
  },
  aiOutputWordsTotal: {
    label: "AI输出字数和",
    color: "var(--chart-7)",
    yAxis: 0,
  },
};

export function HourlyTimeline() {
  return (
    <HourlyTimelineProvider>
      <HourlyTimelineContent />
    </HourlyTimelineProvider>
  );
}

function HourlyTimelineContent() {
  const { data, handleExport, exportVisible, setExportVisible, loading } =
    useHourlyTimeline();
  const [activeLines, setActiveLines] = useState<
    Array<keyof HourlyTimelineResult>
  >(["onlineDevicesCount", "activatedDevicesCount", "onlineRate"]);

  const exportColumns = useHourlyTimelineExportColumns();

  return (
    <>
      <Spin spinning={loading}>
        <CpbTabContent
          title="活跃度时序图"
          toolbar={
            <Button
              variant="outline"
              className="rounded-lg"
              disabled={loading}
              onClick={() => {
                setExportVisible(true);
              }}
            >
              <Download />
              数据导出
            </Button>
          }
        >
          <div className="flex size-full flex-col">
            <HourlyTimelineSearchBar />
            <div className="flex w-full px-[90px]">
              <ChartContainer
                config={chartConfig}
                className="h-[234px] w-3/4 shrink-0"
              >
                <LineChart
                  accessibilityLayer
                  data={data}
                  margin={{ top: 12, bottom: 0, left: 24, right: 24 }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="cutoffTime"
                    tickLine={false}
                    tickMargin={8}
                    minTickGap={32}
                    tickFormatter={(value) => {
                      return dayjs(value).format("HH:mm");
                    }}
                  />
                  <YAxis
                    yAxisId={0}
                    orientation="left"
                    tickLine={false}
                    axisLine={{ strokeDasharray: "3 3" }}
                    domain={([min, max]) => {
                      if (
                        (min === Number.POSITIVE_INFINITY &&
                          max === Number.NEGATIVE_INFINITY) ||
                        max === 0
                      ) {
                        return [0, 1];
                      }

                      const magnitude = Math.pow(
                        10,
                        Math.floor(Math.log10(max)),
                      );
                      let leading = Math.ceil(max / magnitude);
                      if (leading !== 1 && leading % 2 !== 0) {
                        leading += 1;
                      }
                      return [0, leading * magnitude];
                    }}
                  />
                  <YAxis
                    yAxisId={1}
                    orientation="right"
                    tickLine={false}
                    axisLine={{ strokeDasharray: "3 3" }}
                    tickFormatter={(value) => `${value}%`}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        className="w-[200px] gap-2"
                        labelFormatter={(value) => {
                          return dayjs(value).format("MM/DD HH:mm");
                        }}
                        formatter={(value, name) => {
                          const config =
                            chartConfig[name as keyof typeof chartConfig];
                          // 根据 yAxis 类型决定显示格式
                          const displayValue =
                            config.yAxis === 1 ? `${value}%` : value;
                          return (
                            <div className="flex w-full items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div
                                  className="size-2.5 rounded-full"
                                  style={{ backgroundColor: config.color }}
                                />
                                <span>{config.label}</span>
                              </div>
                              <span>{displayValue}</span>
                            </div>
                          );
                        }}
                      />
                    }
                  />

                  {activeLines.map((key) => {
                    const config = chartConfig[key as keyof typeof chartConfig];

                    return (
                      <Line
                        dataKey={key}
                        key={key}
                        type="monotone"
                        strokeWidth={2}
                        stroke={config.color}
                        yAxisId={config.yAxis}
                      />
                    );
                  })}
                </LineChart>
              </ChartContainer>

              <div className="mb-6 flex grow items-end justify-center">
                <div className="flex flex-col gap-2">
                  {Object.entries(chartConfig).map(([key, value]) => (
                    <Button
                      key={key}
                      className="text-foreground flex h-auto cursor-pointer items-center justify-start gap-2 bg-transparent p-0 font-normal shadow-none hover:bg-transparent"
                      onClick={() => {
                        setActiveLines((prev) =>
                          prev.includes(key as keyof HourlyTimelineResult)
                            ? prev.filter((item) => item !== key)
                            : [...prev, key as keyof HourlyTimelineResult],
                        );
                      }}
                    >
                      <div
                        className="size-2.5 rounded-full p-0"
                        style={{
                          backgroundColor: activeLines.includes(
                            key as keyof HourlyTimelineResult,
                          )
                            ? value.color
                            : "var(--chart-disable)",
                        }}
                      />
                      <span className="text-xs">{value.label}</span>
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </CpbTabContent>
      </Spin>

      {exportVisible && data && (
        <ExportModal
          api={handleExport}
          columns={exportColumns}
          filename={`活跃度时序图${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={() => {
            setExportVisible(false);
          }}
          title="活跃度时序图数据导出"
        />
      )}
    </>
  );
}
