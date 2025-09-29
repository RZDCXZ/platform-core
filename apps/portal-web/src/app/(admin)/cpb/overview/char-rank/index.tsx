"use client";

import { useState, useEffect } from "react";

import { CpbTabContent } from "@/app/(admin)/cpb/overview/cpb-tab-content";
import { CharRankResult } from "@/features/daily-dashboard";

import { listCharRankAction } from "./action";
import { CharRankTable } from "./char-rank-table";
import { PieChart } from "./pie-chart";

interface PieChartData {
  name: string;
  value: number;
  ratio: number;
}

export function CharRank() {
  const [charRankData, setCharRankData] = useState<CharRankResult[]>([]);
  const [loading, setLoading] = useState(false);

  // 获取角色热度排名数据
  const fetchCharRankData = async (series?: number[]) => {
    setLoading(true);
    try {
      const res = await listCharRankAction({ series });
      if (res.success && res.data) {
        setCharRankData(res.data.result);
      }
    } catch (error) {
      console.error("Failed to fetch char rank data:", error);
    } finally {
      setLoading(false);
    }
  };

  // 初始加载数据
  useEffect(() => {
    fetchCharRankData();
  }, []);

  // 计算饼图数据
  const total = charRankData.reduce((sum, item) => sum + item.deviceNum, 0);
  const topData = charRankData.slice(0, 14);
  const topSum = topData.reduce((sum, item) => sum + item.deviceNum, 0);
  const topRatio = topData.reduce((sum, item) => sum + item.deviceRatio, 0);
  const othersRatio = 100 - topRatio;
  const othersCount = total - topSum;

  const pieChartData: PieChartData[] = topData.map((item) => ({
    name: item.characterName,
    value: item.deviceNum,
    ratio: item.deviceRatio,
  }));

  // 如果数据超过14条，添加"其他"项
  if (charRankData.length > 14) {
    pieChartData.push({
      name: "其他",
      value: othersCount,
      ratio: othersRatio,
    });
  }

  return (
    <CpbTabContent
      title="角色热度排名"
    >
      <div className="flex items-center gap-2">
      </div>
      <div className="flex gap-6">
        {/* 左侧饼图 */}
        <div className="flex-shrink-0">
          <PieChart
            data={pieChartData}
            total={total}
            className="w-[400px]"
          />
        </div>
        {/* 右侧数据表格 */}
        <div className="flex-1 min-w-0 overflow-hidden h-[386px]">
          <CharRankTable
            data={charRankData}
            loading={loading}
          />
        </div>
      </div>
    </CpbTabContent>
  );
}
