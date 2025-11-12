import { type Table } from "@tanstack/react-table";
import { Download, Upload } from "lucide-react";
import { useMemo, useState } from "react";

import { useSeries } from "@/app/(admin)/dcpam/partners/[id]/series/use-series.tsx";
import { BatchProgress } from "@/components/batch-executor";
import { useConfirmDialog } from "@/components/dialog";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type Character } from "@/features/character";
import { ShelfStatus } from "@/features/common/shelf";
import type { DeviceSeriesWithResourcePolicy } from "@/features/device-series";
import { permissions } from "@/lib/route";

import {
  createResourcePolicyAction,
  deleteResourcePolicyAction,
} from "./action";

interface CharacterToolbarProps {
  table?: Table<Character>;
  pagination?: React.ReactNode;
}

export function CharacterToolbar({ pagination }: CharacterToolbarProps) {
  const { deviceSeries, partnerId, scope } = useSeries();
  const { confirm } = useConfirmDialog();
  const [showBatchProgress, setShowBatchProgress] = useState(false);
  const [batchOperationType, setBatchOperationType] = useState<ShelfStatus>();

  const isAllListed = useMemo(() => {
    if (!deviceSeries.length) return true;
    return deviceSeries.every((series) => series.resourcePolicy);
  }, [deviceSeries]);

  const isAllUnlisted = useMemo(() => {
    if (!deviceSeries.length) return true;
    return deviceSeries.every((series) => !series.resourcePolicy);
  }, [deviceSeries]);

  // 筛选需要处理的设备系列
  const deviceSeriesToProcess = useMemo(() => {
    return batchOperationType === ShelfStatus.LIST
      ? deviceSeries.filter((series) => !series.resourcePolicy)
      : deviceSeries.filter((series) => series.resourcePolicy);
  }, [deviceSeries, batchOperationType]);

  const handleBatchShelf = async (operation: ShelfStatus) => {
    const operationName = operation === ShelfStatus.LIST ? "上架" : "下架";
    const description = `确认将该页设备系列全部从企业 ${scope} ${operationName}吗?`;

    await confirm({
      title: `企业${operationName}确认`,
      description,
      onConfirm: async () => {
        setBatchOperationType(operation);
        setShowBatchProgress(true);
      },
    });
  };

  return (
    <div className="bg-card border-border-table flex items-center justify-between border-b-[0.5px] p-4">
      <div className="flex items-center justify-center gap-3">
        <PermissionGuard requiredPermissions={[permissions.dcpam.edit]}>
          <Button
            className="gap-1.5 rounded-lg"
            variant="outline"
            disabled={isAllListed}
            onClick={() => {
              handleBatchShelf(ShelfStatus.LIST);
            }}
            size="sm"
          >
            <Upload size={16} />
            <span>该页全上架</span>
          </Button>
          <Button
            className="gap-1.5 rounded-lg"
            variant="outline"
            disabled={isAllUnlisted}
            onClick={() => {
              handleBatchShelf(ShelfStatus.UNLIST);
            }}
            size="sm"
          >
            <Download size={16} />
            <span>该页全下架</span>
          </Button>
        </PermissionGuard>
      </div>
      {pagination}
      <BatchProgress
        open={showBatchProgress}
        title={`${
          batchOperationType === ShelfStatus.UNLIST
            ? "设备系列下架"
            : "设备系列上架"
        }进度`}
        onClose={() => {
          setShowBatchProgress(false);
          setBatchOperationType(undefined);
        }}
        items={deviceSeriesToProcess}
        execute={async (
          item: DeviceSeriesWithResourcePolicy,
          index: number,
        ) => {
          if (batchOperationType === ShelfStatus.LIST) {
            await createResourcePolicyAction(item, partnerId, index);
          } else {
            await deleteResourcePolicyAction(item, partnerId);
          }
        }}
        concurrency={5}
        showCancelButton={false}
      />
    </div>
  );
}
