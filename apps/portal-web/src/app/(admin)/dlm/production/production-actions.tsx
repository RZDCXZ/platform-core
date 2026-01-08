"use client";

import dayjs from "dayjs";
import { FileSpreadsheet } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DeviceGenRecord } from "@/features/device-gen-record";
import { permissions } from "@/lib/route";

import { useProduction } from "./use-production";

interface ProductionActionsProps {
  record: DeviceGenRecord;
}

export function ProductionActions({ record }: ProductionActionsProps) {
  const { setExportData, setExportVisible } = useProduction();

  const handleDownload = (id: string, createAt: string, quantity: number) => {
    setExportData({ id, createAt, quantity });
    setExportVisible(true);
  };

  const handleClick = () => {
    handleDownload(
      record.id,
      dayjs(record.createAt).toISOString() || "",
      record.quantity,
    );
  };

  if (record.status === "DOING") {
    return null;
  }

  if (record.status === "ERROR" || record.status === "DONE") {
    return (
      <div className="inline-flex w-fit gap-3">
        <PermissionGuard
          requiredPermissions={[permissions.dlm.production.download]}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <FileSpreadsheet
                className="cursor-pointer"
                size={16}
                onClick={(event) => {
                  event.stopPropagation();
                  handleClick();
                }}
              />
            </TooltipTrigger>
            <TooltipContent>查看结果</TooltipContent>
          </Tooltip>
        </PermissionGuard>
      </div>
    );
  }

  return <span className="text-muted-foreground">--</span>;
}
