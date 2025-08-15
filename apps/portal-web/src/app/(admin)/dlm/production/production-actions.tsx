"use client";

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
  const { handleDownload } = useProduction();

  const handleClick = () => {
    handleDownload(
      record.id,
      record.createAt?.toISOString() || "",
      record.quantity,
    );
  };

  if (record.status === "DOING") {
    return <span className="text-muted-foreground">生成中</span>;
  }

  if (record.status === "ERROR") {
    return <span className="text-destructive">生成失败</span>;
  }

  if (record.status === "DONE") {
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
