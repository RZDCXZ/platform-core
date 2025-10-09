"use client";

import dayjs from "dayjs";
import { Download } from "lucide-react";

import { CpbTabContent } from "@/app/(admin)/cpb/overview/cpb-tab-content";
import { Button } from "@/components/ui/button";
import { ExportModal } from "@/components/xlsx-export-modal";

import { CharStatsSearchBar } from "./char-stats-search-bar";
import { CharStatsTable, columns } from "./char-stats-table";
import { CharStatsProvider, useCharStats } from "./use-char-stats";

function CharStatsContent() {
  const {
    data,
    handleExport,
    exportVisible,
    setExportVisible,
  } = useCharStats();

  return (
    <>
      <CpbTabContent
        title="角色每日活跃度"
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
        <div className="flex size-full flex-col">
          <CharStatsSearchBar />
          <div className="bg-card flex grow flex-col overflow-hidden">
            <div className="flex h-full flex-col">
              <CharStatsTable />
            </div>
          </div>
        </div>
      </CpbTabContent>

      {exportVisible && data && (
        <ExportModal
          api={handleExport}
          columns={columns}
          filename={`角色每日活跃度${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={() => {
            setExportVisible(false);
          }}
          title="角色每日活跃度数据导出"
        />
      )}
    </>
  );
}

export function CharStats() {
  return (
    <CharStatsProvider>
      <CharStatsContent />
    </CharStatsProvider>
  );
}
