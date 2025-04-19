'use client';

import { useRef, useState } from 'react';

import { Card } from '@repo/ui/cards';
import { AnnotationLineChart } from '@repo/ui/charts/line';
import { Search, X } from '@repo/ui/icons';
import { Modal, ModalBody, ModalHeader } from '@repo/ui/modal';
import type { ApexOptions } from 'apexcharts';
import Link from 'next/link';

import { useStockStats } from '@/app/(admin)/stock/stats/use-stock-stats';
import { generateQueryString } from '@/helpers/search';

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
    status: ['WAITING'],
  },
  toBeDestroyed: {
    status: ['RETURNED'],
    stockStatus: ['IN_STOCK'],
  },
  destroyed: {
    status: ['DESTROYED'],
  },
  toBeReceived: {
    status: ['RETURNED'],
    stockStatus: ['STOCK_OUT'],
  },
  abnormalShipped: { abnormalStates: ['ABNORMAL_SHIPPING'] },
  toBeShipped: {
    abnormalStates: ['PENDING_SHIPMENT'],
  },
  refundOnly: { abnormalStates: ['REFUND_ONLY'] },
  usedAfterDestroyed: { abnormalStates: ['IN_USE_AFTER_DESTRUCTION'] },
};

// 千分位格式化数字
function formatNumber(num: number) {
  return num.toString().replace(/\B(?:(?:\d{3})+(?!\d))/g, ',');
}

// 创建自定义tooltip
function createCustomTooltip(trend: StatsCardProps['trend']) {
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
    const dateParts = dateStr.split('-');
    let formattedDate = dateStr;
    if (dateParts.length >= 3) {
      const year = dateParts[0];
      const month = dateParts[1].padStart(2, '0');
      const day = dateParts[2].padStart(2, '0');
      formattedDate = `${year}年${month}月${day}日`;
    }
    const value = formatNumber(series[seriesIndex][dataPointIndex]);
    return `<div style="background: white;color: rgba(0,0,0,0.85); font-size: 14px; padding: 8px 12px; border-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.15);">
        <div>${formattedDate}</div>
        <div style="font-weight: bold;">${value}</div>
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
  color: '#000000',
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
  const { itemsQueryString } = useStockStats();
  // 当 open 状态变化时，控制模态框的显示或隐藏
  if (open && modalRef.current && !modalRef.current.open) {
    modalRef.current.showModal();
  } else if (!open && modalRef.current && modalRef.current.open) {
    modalRef.current.close();
  }

  // 阻止点击背景关闭模态框
  const handleBackdropClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const chartOptions: ApexOptions = {
    chart: {
      toolbar: {
        show: false,
      },
      dropShadow: dropShadowConfig,
    },
    tooltip: {
      custom: createCustomTooltip(trend),
    },
    yaxis: {
      labels: {
        formatter: (val) => formatNumber(val),
      },
    },
    grid: {
      padding: {
        left: 20,
        right: 20,
      },
    },
  };

  return (
    <Modal
      className="!max-w-[704px]"
      onClick={handleBackdropClick}
      ref={modalRef}
    >
      <ModalHeader className="flex justify-between items-center">
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-4">
            <span className="!text-[14px] text-black/85 font-bold">
              {title}
            </span>
            <Link
              className="text-[#1677ff] text-[12px] flex items-center gap-1 focus:outline-none"
              href={`/stock/items?${linkParamString}${itemsQueryString ? `&${itemsQueryString}` : ''}`}
            >
              <Search className="h-3.5 w-3.5" />
              <span>查看明细</span>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <X className="h-4 cursor-pointer" onClick={onClose} />
          </div>
        </div>
      </ModalHeader>
      <ModalBody>
        <AnnotationLineChart
          height={320}
          options={chartOptions}
          primaryColor={primaryColor}
          seriesData={trend.map((item) => item.total)}
          xAxisLabels={trend.map((item) => item.date)}
        />
      </ModalBody>
    </Modal>
  );
}

export function StatsCard({
  id,
  title,
  latest,
  yesterdayTitle,
  yesterdayTotal,
  trend,
  primaryColor = '#4096ff',
}: StatsCardProps) {
  const [visible, setVisible] = useState(false);
  const linkParamString = generateQueryString(linkParams[id]);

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
    grid: {
      show: false,
      padding: {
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
      custom: createCustomTooltip(trend),
    },
  };

  return (
    <>
      <Card
        bordered={false}
        className="w-[252px] h-[160px] cursor-pointer shadow-md bg-white"
        onClick={() => {
          setVisible(true);
        }}
      >
        <div className="flex flex-col justify-between p-4">
          <div>
            <div className="text-gray-500 text-[14px] text-black/35">
              {title}
            </div>
            <div className="text-[24px] text-black/85 font-bold">
              {formatNumber(latest)}
            </div>
          </div>

          <AnnotationLineChart
            height={35}
            options={miniChartOptions}
            primaryColor={primaryColor}
            seriesData={trend.map((item) => item.total)}
            xAxisLabels={trend.map((item) => item.date)}
          />

          <div className="h-[1px] bg-black/5 my-[10px]" />

          <div className="flex text-[14px] text-black/35">
            <div>{yesterdayTitle}</div>
            <div className="ml-2">{formatNumber(yesterdayTotal)}</div>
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
