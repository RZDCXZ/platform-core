"use client";

import { type Table } from "@tanstack/react-table";
import { Eye } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { NakedCard } from "@/components/card-container";
import {
  createColumnHelper,
  ControlledDataTable,
} from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { generateQueryString } from "@/helpers/search";
import { routes } from "@/lib/route";

const columnHelper = createColumnHelper<{ sn: string }>();
const snColumns = (order: string) => [
  columnHelper.accessor("sn", {
    header: "设备 SN",
  }),
  columnHelper.display({
    id: "action",
    header: "操作",
    cell: ({ row }) => (
      <Link
        aria-label="Show sn detail"
        href={routes.apps.snLookup.order.sn.baseInfo.path(
          order,
          row.original.sn,
        )}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <Button aria-label="Show SN" variant="ghost" size="sm">
              <Eye size={16} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>查看</TooltipContent>
        </Tooltip>
      </Link>
    ),
  }),
];

interface SnTableToolbarProps {
  table?: Table<{ sn: string }>;
  pagination?: React.ReactNode;
  order: string;
}

function SnTableToolbar({ pagination, order }: SnTableToolbarProps) {
  return (
    <div className="bg-card border-border-table flex items-center justify-between border-b-[0.5px] p-4">
      <div className="text-foreground/80 text-sm">
        请选择订单号 <span className="text-foreground">{order}</span> 下的设备：
      </div>
      {pagination}
    </div>
  );
}

interface SnTableProps {
  order: string;
  snList: { sn: string }[];
  pageIndex: number;
  pageSize: number;
  total: number;
}

export function SnTable({
  order,
  snList,
  pageIndex,
  pageSize,
  total,
}: SnTableProps) {
  const columns = snColumns(order);
  const router = useRouter();

  const handlePageChange = (index: number, size: number) => {
    const queryString = generateQueryString({
      pageIndex: index,
      pageSize: size,
    });
    router.push(`?${queryString}`);
  };

  return (
    <NakedCard className="flex max-h-full w-full flex-col overflow-hidden bg-transparent">
      <div className="bg-card grow overflow-auto">
        <ControlledDataTable
          columns={columns}
          data={snList}
          loading={false}
          pageIndex={pageIndex}
          pageSize={pageSize}
          total={total}
          showPagination={false}
          onPageChange={handlePageChange}
          // eslint-disable-next-line react/no-unstable-nested-components -- disable rule for next line
          toolbarComponent={({ table, pagination }) => (
            <SnTableToolbar
              table={table}
              pagination={pagination}
              order={order}
            />
          )}
        />
      </div>
    </NakedCard>
  );
}
