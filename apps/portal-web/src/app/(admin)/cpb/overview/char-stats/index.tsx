"use client";

import { Download } from "lucide-react";

import { CpbTabContent } from "@/app/(admin)/cpb/overview/cpb-tab-content";
import { Button } from "@/components/ui/button";

import { CharStatsSearchBar } from "./char-stats-search-bar";
import { CharStatsTable } from "./char-stats-table";
import { CharStatsProvider } from "./use-char-stats";

export function CharStats() {
  return (
    <CpbTabContent
      title="角色每日活跃度"
      toolbar={
        <Button variant="outline" className="rounded-lg">
          <Download />
          数据导出
        </Button>
      }
    >
      <CharStatsProvider>
        <div className="flex size-full flex-col">
          <CharStatsSearchBar />
          <div className="bg-card flex grow flex-col overflow-hidden">
            <div className="flex h-full flex-col">
              <CharStatsTable />
            </div>
          </div>
        </div>
      </CharStatsProvider>
    </CpbTabContent>
  );
}
