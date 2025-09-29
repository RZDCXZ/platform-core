"use client";

import { Download } from "lucide-react";

import { CpbTabContent } from "@/app/(admin)/cpb/overview/cpb-tab-content";
import { Button } from "@/components/ui/button";

export function DailyTimeline() {
  return (
    <CpbTabContent
      title="每日报告"
      toolbar={
        <Button variant="outline" className="rounded-lg">
          <Download />
          数据导出
        </Button>
      }
    >
      <></>
    </CpbTabContent>
  );
}
