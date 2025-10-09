"use client";

import dayjs from "dayjs";
import { Download } from "lucide-react";

import { CpbTabContent } from "@/app/(admin)/cpb/overview/cpb-tab-content";
import { Button } from "@/components/ui/button";
import { ExportModal } from "@/components/xlsx-export-modal";

import { CharRankSearchBar } from "./char-rank-search-bar";
import { CharRankTable, columns } from "./char-rank-table";
import { PieChart } from "./pie-chart";
import { CharRankProvider, useCharRank } from "./use-char-rank";

interface PieChartData {
  name: string;
  value: number;
  ratio: number;
}

function CharRankContent() {
  const {
    data: charRankData,
    loading,
    handleExport,
    exportVisible,
    setExportVisible,
  } = useCharRank();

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
    <>
      <CpbTabContent
        title="角色热度排名"
        toolbar={
          <Button
            variant="outline"
            className="rounded-lg"
            onClick={() => {
              setExportVisible(true);
            }}
          >
            <Download />
            数据导出
          </Button>
        }
      >
        <CharRankSearchBar />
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
      {exportVisible && charRankData && (
        <ExportModal
          api={handleExport}
          columns={columns}
          filename={`角色热度排名${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={() => {
            setExportVisible(false);
          }}
          title="角色热度排名数据导出"
        />
      )}
    </>
  );
}

export function CharRank() {
  return (
    <CharRankProvider>
      <CharRankContent />
    </CharRankProvider>
  );
}
