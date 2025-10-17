"use client";

import { ymdhms } from "@repo/ts-utils/time";

import { createColumnHelper } from "@/components/data-table";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import type { DeviceLog } from "@/features/device-logs";
import {
  toDeviceLogsModerationText,
  toDeviceLogSourceText,
  toDeviceLogTypeText,
} from "@/features/device-logs";

interface PayloadViewerProps {
  log: DeviceLog;
}

function PayloadViewer({ log }: PayloadViewerProps) {
  const formatJSON = (jsonString: string) => {
    try {
      const obj = JSON.parse(jsonString);
      return JSON.stringify(obj, null, 2);
    } catch {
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
        <pre className="max-h-[6 x0vh] bg-background overflow-auto rounded-lg p-4 text-sm">
          {log.payload ? formatJSON(log.payload) : ""}
        </pre>
      </DialogContent>
    </Dialog>
  );
}

const columnHelper = createColumnHelper<DeviceLog>();

export const getLogAccountColumns = () => [
  columnHelper.accessor("id", {
    header: "日志 ID",
    cell: ({ row }) => (
      <span className="font-mono">{row.original.id.slice(-6)}</span>
    ),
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
  columnHelper.display({
    id: "userIds",
    header: "相关用户",
    cell: ({ row }) => {
      const log = row.original;
      const users = log.users || [];

      if (users.length === 0) {
        return <span>--</span>;
      }
      return (
        <div className="flex">
          {users.map((user, index) => (
            <span key={`${row.id}-${index}`}>
              {user.phone ? (
                user.phone
              ) : (
                <span className="font-mono">{user.id.slice(-6)}</span>
              )}
              {index < users.length - 1 && <span>，</span>}
            </span>
          ))}
        </div>
      );
    },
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
  columnHelper.accessor("contentTranslated", {
    header: "操作内容",
    cell: ({ row }) => {
      const log = row.original;
      if (log.contentTranslated) {
        return log.contentTranslated;
      }
      return <PayloadViewer log={log} />;
    },
  }),
];
