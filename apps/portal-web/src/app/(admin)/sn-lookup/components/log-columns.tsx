"use client";

import { ymdhms } from "@repo/ts-utils/helpers";

import { type DeviceLogWithContent } from "@/app/(admin)/sn-lookup/use-log";
import { createColumnHelper } from "@/components/data-table";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import {
  toDeviceLogsModerationText,
  toDeviceLogSourceText,
  toDeviceLogTypeText,
} from "@/features/device-logs";

import { UserInfoDrawer } from "./user-info-drawer";

interface PayloadViewerProps {
  log: DeviceLogWithContent;
}

function PayloadViewer({ log }: PayloadViewerProps) {
  const formatJSON = (jsonString: string) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- ignore type check
      const obj = JSON.parse(jsonString);
      return JSON.stringify(obj, null, 2);
    } catch (error) {
      return jsonString;
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <div className="hover:text-primary cursor-pointer truncate">
          {toDeviceLogSourceText(log.source) || log.source}/
          {toDeviceLogTypeText(log.type) || log.type}: {log.payload}
        </div>
      </DialogTrigger>
      <DialogContent>
        <pre className="max-h-[60vh] overflow-auto rounded-lg bg-gray-100 p-4 text-sm">
          {log.payload ? formatJSON(log.payload) : ""}
        </pre>
      </DialogContent>
    </Dialog>
  );
}

const columnHelper = createColumnHelper<DeviceLogWithContent>();

export const getLogColumns = () => [
  columnHelper.accessor("id", {
    header: "日志 ID",
    cell: ({ row }) => row.original.id.slice(-6),
  }),
  columnHelper.accessor("createAt", {
    header: "发生时间",
    enableSorting: true,
    cell: ({ row }) => ymdhms(row.original.createAt ?? "--"),
  }),
  columnHelper.accessor("type", {
    header: "类别",
    cell: ({ row }) =>
      toDeviceLogTypeText(row.original.type) || row.original.type,
  }),
  columnHelper.accessor("userId", {
    header: "所属用户",
    cell: ({ row }) => <UserInfoDrawer userId={row.original.userIds?.[0]} />,
  }),
  columnHelper.accessor("source", {
    header: "来源",
    cell: ({ row }) =>
      toDeviceLogSourceText(row.original.source) || row.original.source,
  }),
  columnHelper.accessor("moderation", {
    header: "是否敏感",
    cell: ({ row }) => toDeviceLogsModerationText(row.original),
  }),
  columnHelper.accessor("content", {
    header: "操作内容",
    cell: ({ row }) => {
      const log = row.original;
      if (log.content) {
        return log.content;
      }
      return <PayloadViewer log={log} />;
    },
  }),
];
