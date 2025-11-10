import { type Table } from "@tanstack/react-table";
import { ArrowUpDown, Download, Upload } from "lucide-react";
import { useMemo, useState } from "react";

import { BatchProgress } from "@/components/batch-executor";
import { useConfirmDialog } from "@/components/dialog";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import dayjs from "@/dayjs-config";
import { ShelfStatus } from "@/features/common/shelf";
import { type Voice } from "@/features/voice";
import { permissions } from "@/lib/route";

import { createAccessPolicyInVoice, deleteAccessPolicyInVoice } from "./action";
import { useVoice } from "./use-voices";

interface VoiceToolbarProps {
  table?: Table<Voice>;
  pagination?: React.ReactNode;
}
export function VoiceToolbar({ pagination }: VoiceToolbarProps) {
  const { voices, characterId, characterName, setShowSortVoiceModal } =
    useVoice();
  const { confirm } = useConfirmDialog();
  const [showBatchProgress, setShowBatchProgress] = useState(false);
  const [batchOperationType, setBatchOperationType] = useState<ShelfStatus>();

  const listedCount = useMemo(
    () => voices.filter((char) => char.accessPolicy).length,
    [voices],
  );

  const isAllListed = useMemo(() => {
    if (!voices.length) return true;
    return voices.every((char) => char.accessPolicy);
  }, [voices]);

  const isAllUnlisted = useMemo(() => {
    if (!voices.length) return true;
    return voices.every((char) => !char.accessPolicy);
  }, [voices]);

  // 筛选需要处理的声音
  const voicesToProcess = useMemo(() => {
    return batchOperationType === ShelfStatus.LIST
      ? voices.filter((voice) => !voice.accessPolicy)
      : voices.filter((voice) => voice.accessPolicy);
  }, [voices, batchOperationType]);

  const handleBatchShelf = async (operation: ShelfStatus) => {
    const operationName = operation === ShelfStatus.LIST ? "上架" : "下架";
    const description = `确认将该页声音全部从角色 ${characterName} ${operationName}吗?`;

    await confirm({
      title: `角色${operationName}确认`,
      description,
      onConfirm: async () => {
        setBatchOperationType(operation);
        setShowBatchProgress(true);
      },
    });
  };

  return (
    <div className="bg-card border-border-table flex items-center justify-between gap-3 border-b-[0.5px] p-4">
      <div className="flex items-center justify-center gap-3">
        <PermissionGuard requiredPermissions={[permissions.cdcc.publish]}>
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
        <PermissionGuard requiredPermissions={[permissions.cdcc.sort]}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Show voices"
                className="gap-1.5 rounded-lg"
                variant="outline"
                disabled={!listedCount}
                onClick={() => {
                  setShowSortVoiceModal(true);
                }}
                size="sm"
              >
                <ArrowUpDown size={24} />
                <span>调整顺序</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent className="rounded-lg">
              {listedCount > 0
                ? "调整已上架声音展示顺序"
                : "仅可对已上架声音进行顺序调整"}
            </TooltipContent>
          </Tooltip>
        </PermissionGuard>
      </div>
      {pagination}
      <BatchProgress
        open={showBatchProgress}
        title={`${
          batchOperationType === ShelfStatus.UNLIST ? "声音下架" : "声音上架"
        }进度`}
        onClose={() => {
          setShowBatchProgress(false);
          setBatchOperationType(undefined);
        }}
        items={voicesToProcess}
        execute={async (item: Voice, index: number) => {
          const order = dayjs().unix() - index / 1000;
          if (batchOperationType === ShelfStatus.LIST) {
            await createAccessPolicyInVoice(item, characterId, order);
          } else {
            await deleteAccessPolicyInVoice(item, characterId);
          }
        }}
        concurrency={5}
        showCancelButton={false}
      />
    </div>
  );
}
