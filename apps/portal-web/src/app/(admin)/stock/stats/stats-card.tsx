"use client";

import { FileText, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";

import { generateItemsQueryString } from "@/app/(admin)/stock/stats/helper";
import { useStockStats } from "@/app/(admin)/stock/stats/use-stock-stats";
import AnnotationLineChart from "@/components/charts/annotation-line-chart";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { generateQueryString } from "@/helpers/search";

import type { ApexOptions } from "apexcharts";

interface StatsCardProps {
  id: string;
  title: string;
  latest: number;
  yesterdayTitle: string;
  yesterdayTotal: number;
  trend: {
    date: string;
    total: number;
  }[];
  primaryColor?: string;
}

const linkParams: Record<string, Record<string, string[]>> = {
  availableStock: {
    status: ["WAITING"],
    stockStatus: ["IN_STOCK"],
  },
  toBeDestroyed: {
    status: ["RETURNED"],
    stockStatus: ["IN_STOCK"],
  },
  destroyed: {
    status: ["DESTROYED"],
  },
  toBeReceived: {
    status: ["RETURNED"],
    stockStatus: ["STOCK_OUT"],
  },
  abnormalShipped: {
    status: ["WAITING", "UNSPECIFIED"],
    stockStatus: ["STOCK_OUT"],
  },
  toBeShipped: {
    status: ["SHIPPED"],
    stockStatus: ["IN_STOCK"],
  },
  refundOnly: { status: ["DESTROYED"], stockStatus: ["STOCK_OUT"] },
  usedAfterDestroyed: { abnormalStates: ["IN_USE_AFTER_DESTRUCTION"] },
  unAvailableStock: {
    status: ["UNSPECIFIED"],
  },
};

// 千分位格式化数字
function formatNumber(num: number) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// 创建自定义<tooltip></tooltip>
function createCustomTooltip(
  trend: StatsCardProps["trend"],
  title: string,
  primaryColor: string,
  isDarkMode: boolean,
) {
  return function custom({
    series,
    seriesIndex,
    dataPointIndex,
  }: {
    series: number[][];
    seriesIndex: number;
    dataPointIndex: number;
  }) {
    const dateStr = trend[dataPointIndex].date;
    const dateParts = dateStr.split("-");
    let formattedDate = dateStr;
    if (dateParts.length >= 3) {
      const year = dateParts[0];
      const month = dateParts[1].padStart(2, "0");
      const day = dateParts[2].padStart(2, "0");
      formattedDate = `${year}-${month}-${day}`;
    }
    const value = formatNumber(series[seriesIndex][dataPointIndex]);
    const titleBg = isDarkMode ? "#121416" : "#e6e6e6";
    const tooltipBg = isDarkMode ? "#121416" : "";
    return `<div style="min-width:160px; border-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.15); background:${tooltipBg}">
        <div style="padding:10px 12px; background:${titleBg}" >${title}</div>
        <div style="display:flex; justify-content:space-between;align-items:center; padding:10px 12px;" >
          <div style="display:flex; align-items:center;" >
            <div style="width:12px;height:12px; border-radius:50%; background:${primaryColor};margin-right:8px;margin-top:1px" ></div>
            <div style="margin-right:8px">${formattedDate}</div>
          </div>
          <div style="font-weight: bold">${value}</div>
        </div>

      </div>`;
  };
}

// 创建阴影配置
const dropShadowConfig = {
  enabled: true,
  top: 4,
  left: 0,
  blur: 4,
  opacity: 0.25,
  color: "#000000",
};

// 详情弹窗组件
function ChartModal({
  title,
  trend,
  primaryColor,
  open,
  onClose,
  linkParamString,
}: {
  title: string;
  trend: {
    date: string;
    total: number;
  }[];
  primaryColor: string;
  open: boolean;
  onClose: () => void;
  linkParamString: string;
}) {
  const modalRef = useRef<HTMLDialogElement>(null);
  const searchParams = useSearchParams();
  const [itemsQueryString, setItemsQueryString] = useState("");
  const { sellers, mfrs, series } = useStockStats();
  const { resolvedTheme } = useTheme();

  // 计算 itemsQueryString
  useEffect(() => {
    if (searchParams) {
      setItemsQueryString(
        generateItemsQueryString(searchParams, sellers, mfrs, series),
      );
    }
  }, [searchParams, sellers, mfrs, series]);

  // 当 open 状态变化时，控制模态框的显示或隐藏
  if (open && modalRef.current && !modalRef.current.open) {
    modalRef.current.showModal();
  } else if (!open && modalRef.current?.open) {
    modalRef.current.close();
  }

  const chartOptions: ApexOptions = {
    chart: {
      toolbar: {
        show: false,
      },
      dropShadow: dropShadowConfig,
    },
    stroke: {
      width: 2,
    },
    markers: {
      size: 4,
      strokeWidth: 2,
      hover: {
        size: 5,
      },
    },
    tooltip: {
      custom: createCustomTooltip(
        trend,
        title,
        primaryColor,
        resolvedTheme === "dark",
      ),
    },
    yaxis: {
      labels: {
        formatter: (val) => formatNumber(val),
      },
    },
    grid: {
      padding: {
        top: 12,
        bottom: 12,
        left: 20,
        right: 20,
      },
    },
  };

  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="gap-0 p-0">
        <AlertDialogHeader>
          <AlertDialogTitle>
            <div className="flex h-[52px] w-full items-center justify-between p-5">
              <div className="flex items-center gap-4">
                <span className="text-sm! text-foreground/80 font-medium">
                  {title}
                </span>
                <Link
                  className="focus:outline-hidden text-primary flex items-center gap-1 text-sm"
                  href={`/stock/items?${linkParamString}${itemsQueryString ? `&${itemsQueryString}` : ""}`}
                >
                  <FileText className="size-4" />
                  <span className="font-normal underline">查看明细</span>
                </Link>
              </div>
            </div>
          </AlertDialogTitle>
        </AlertDialogHeader>
        <Separator className="h-[0.5px]! bg-card-foreground/5" />
        <AnnotationLineChart
          height={285}
          className="box-border p-5"
          options={chartOptions}
          primaryColor={primaryColor}
          seriesData={trend.map((item) => item.total)}
          xAxisLabels={trend.map((item) => item.date)}
        />
        <Separator className="h-[0.5px]! bg-card-foreground/5" />
        <AlertDialogFooter className="h-[56px] px-5 py-3">
          <Button
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            onClick={onClose}
            variant="outline"
          >
            <X size={16} />
            关闭
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function StatsCard({
  id,
  title,
  latest,
  yesterdayTitle,
  yesterdayTotal,
  trend,
  primaryColor = "#4096ff",
}: StatsCardProps) {
  const [visible, setVisible] = useState(false);
  const linkParamString = generateQueryString(linkParams[id]);
  const { resolvedTheme } = useTheme();

  const miniChartOptions: ApexOptions = {
    chart: {
      toolbar: {
        show: false,
      },
      sparkline: {
        enabled: true,
      },
      dropShadow: dropShadowConfig,
    },
    stroke: {
      width: 1.5,
    },
    markers: {
      size: 3,
      strokeWidth: 1.5,
      hover: {
        size: 4,
      },
    },
    grid: {
      show: false,
      padding: {
        top: 8,
        bottom: 8,
        left: 4,
        right: 4,
      },
    },
    xaxis: {
      labels: {
        show: false,
      },
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
    },
    yaxis: {
      show: false,
    },
    tooltip: {
      custom: createCustomTooltip(
        trend,
        title,
        primaryColor,
        resolvedTheme === "dark",
      ),
    },
  };

  return (
    <>
      <Card
        className="h-[228.5px] w-[266px] cursor-pointer rounded px-5 py-4"
        onClick={() => {
          setVisible(true);
        }}
      >
        <div className="flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="text-foreground/60 text-sm">{title}</div>
            <div className="h-8 text-[24px] font-medium">
              {formatNumber(latest)}
            </div>
          </div>

          <AnnotationLineChart
            height={72}
            options={miniChartOptions}
            primaryColor={primaryColor}
            seriesData={trend.map((item) => item.total)}
            xAxisLabels={trend.map((item) => item.date)}
          />

          <div className="bg-foreground/20 h-[0.5px]" />

          <div className="flex justify-between text-sm">
            <div className="text-foreground/60">{yesterdayTitle}</div>
            <div className="font-medium">{formatNumber(yesterdayTotal)}</div>
          </div>
        </div>
      </Card>

      <ChartModal
        linkParamString={linkParamString}
        onClose={() => {
          setVisible(false);
        }}
        open={visible}
        primaryColor={primaryColor}
        title={title}
        trend={trend}
      />
    </>
  );
}
