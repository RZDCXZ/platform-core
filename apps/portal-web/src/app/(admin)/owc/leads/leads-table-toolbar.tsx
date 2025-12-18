"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { type Table } from "@tanstack/react-table";
import dayjs from "dayjs";
import { Download } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { ResponsiveButton } from "@/components/ui/responsive-button";
import { ExportModal } from "@/components/xlsx-export-modal";
import type { Leads, ListLeadsQuery } from "@/features/website-content";
import type { SearchParamsType } from "@/types/search";

import { listLeadsAction } from "./action";
import { toQuery } from "./helper";
import { useLeadsColumns } from "./leads-columns";
// import { useLeads } from "./use-leads";

interface LeadsTableToolbarProps {
  table?: Table<Leads>;
  pagination?: React.ReactNode;
}

export function LeadsTableToolbar({ pagination }: LeadsTableToolbarProps) {
  const [exportVisible, setExportVisible] = useState(false);
  const searchParams = useSearchParams();
  const columns = useLeadsColumns();

  // 数据导出查询
  const handleFetchForExport = async (query: ListLeadsQuery) => {
    const res = await listLeadsAction(query);
    return {
      total: res.data?.total || 0,
      result:
        res.data?.result?.map((item) => ({
          ...item,
          createAt: item.createAt ? ymdhms(item.createAt) : "--",
        })) || [],
    };
  };
  return (
    <div className="bg-card border-border-table flex flex-none items-center justify-between border-b-[0.5px] p-4">
      {exportVisible ? (
        <ExportModal
          api={handleFetchForExport}
          args={toQuery(
            Object.fromEntries(
              searchParams?.entries() || [],
            ) as SearchParamsType,
          )}
          columns={columns}
          filename={`订阅邮箱${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={() => {
            setExportVisible(false);
          }}
          title="订阅邮箱数据导出"
        />
      ) : null}
      <ResponsiveButton
        variant="outline"
        size="sm"
        className="h-8 rounded-md px-3 text-xs"
        onClick={() => {
          setExportVisible(true);
        }}
        icon={Download}
        label="导出"
      />
      {pagination}
    </div>
  );
}
