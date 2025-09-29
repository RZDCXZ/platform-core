"use client";

import { Download } from "lucide-react";

import { CpbTabContent } from "@/app/(admin)/cpb/overview/cpb-tab-content";
import { Button } from "@/components/ui/button";

export function HourlyTimeline() {
  return (
    <CpbTabContent
      title="活跃度时序图"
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
