"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";

import { CpbTabContent } from "@/app/(admin)/cpb/overview/cpb-tab-content";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import dayjs from "@/dayjs-config";

import {
  getCharStatsWithCharacterAction,
  type CharStatsWithCharacter,
} from "./action";
import { useCharStatsColumns } from "./char-stats-columns";

export function CharStats() {
  const [data, setData] = useState<CharStatsWithCharacter[]>([]);
  const [loading, setLoading] = useState(true);

  const columns = useCharStatsColumns();

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        // 默认查询最近30天的数据
        const endDate = dayjs().subtract(1, "day").endOf("day");
        const startDate = dayjs().subtract(30, "day").startOf("day");

        const query = {
          startTime: startDate.format("YYYY-MM-DD"),
          endTime: endDate.format("YYYY-MM-DD"),
          timezone: dayjs.tz.guess(),
        };

        const result = await getCharStatsWithCharacterAction(query);
        if (result.success && result.data) {
          setData(result.data);
        } else {
          console.error("加载数据失败:", result.message);
        }
      } catch (err) {
        console.error("加载数据失败:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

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
      <div className="bg-card flex grow flex-col overflow-hidden">
        <div className="flex h-full flex-col">
          <DataTable
            columns={columns}
            data={data}
            loading={loading}
            showPagination={true}
            className="h-full"
          />
        </div>
      </div>
    </CpbTabContent>
  );
}
