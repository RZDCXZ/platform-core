"use client";

import { useMemo, useState } from "react";
import { PieChart as RechartsPieChart, Pie, Cell } from "recharts";

import { ChartContainer, ChartTooltip } from "@/components/ui/chart";

interface PieChartData {
  name: string;
  value: number;
  ratio: number;
}

interface PieChartProps {
  data: PieChartData[];
  total: number;
  className?: string;
}

const customColors = [
  "#1E90FF",
  "#FF69B4",
  "#FFFF00",
  "#ADFF2F",
  "#40E0D0",
  "#9370DB",
  "#FFA07A",
  "#20B2AA",
  "#FF6347",
  "#32CD32",
  "#48D1CC",
  "#87CEFA",
  "#DA70D6",
  "#4682B4",
  "#4542B4",
];

export function PieChart({ data, total, className }: PieChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const chartData = useMemo(() => {
    return data.map((item, index) => ({
      ...item,
      fill: customColors[index % customColors.length],
    }));
  }, [data]);

  return (
    <div className={`relative ${className}`}>
      <ChartContainer config={{}} className="h-[400px] w-[400px] p-5">
        <RechartsPieChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={120}
            paddingAngle={2}
            dataKey="value"
            startAngle={90}
            endAngle={-270}
            onMouseEnter={(_, index) => setActiveIndex(index)}
            onMouseLeave={() => setActiveIndex(null)}
            animationBegin={0}
            animationDuration={500}
            animationEasing="linear"
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.fill}
                stroke={activeIndex === index ? entry.fill : "none"}
                strokeWidth={activeIndex === index ? 3 : 0}
                style={{
                  filter:
                    activeIndex === index
                      ? "brightness(1.15) drop-shadow(0 6px 12px rgba(0,0,0,0.2))"
                      : "brightness(1)",
                  transform: activeIndex === index ? "scale(1.03)" : "scale(1)",
                  transformOrigin: "center",
                  transition: "all 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                  cursor: "pointer",
                  opacity: 1,
                }}
              />
            ))}
          </Pie>
          <ChartTooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length > 0) {
                const data = payload[0].payload;
                return (
                  <div
                    className="bg-primary-foreground rounded-lg border p-3 shadow-lg"
                    style={{ borderColor: data.fill }}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="h-3 w-3 flex-shrink-0 rounded-full"
                        style={{ backgroundColor: data.fill }}
                      />
                      <span className="text-foreground text-sm font-medium">
                        {data.name}
                      </span>
                      <span className="text-foreground/80 text-sm">
                        {data.ratio}%
                      </span>
                      <span className="text-foreground/80 text-sm">
                        {data.value}
                      </span>
                    </div>
                  </div>
                );
              }
              return null;
            }}
            allowEscapeViewBox={{ x: true, y: true }}
            wrapperStyle={{
              outline: "none",
              zIndex: 1000,
              pointerEvents: "none",
            }}
          />
        </RechartsPieChart>
      </ChartContainer>

      {/* 中心显示总数 */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="text-muted-foreground text-sm">总数</div>
          <div className="text-foreground text-2xl">{total}</div>
        </div>
      </div>
    </div>
  );
}
