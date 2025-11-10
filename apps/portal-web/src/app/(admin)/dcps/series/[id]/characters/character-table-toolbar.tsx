import { type Table } from "@tanstack/react-table";
import { ArrowUpDown, Download, Upload } from "lucide-react";
import { useMemo, useState } from "react";

import {
  createAccessPolicyInSeries,
  deleteAccessPolicyInSeries,
} from "@/app/(admin)/dcps/series/[id]/characters/action";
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
import {
  type Character,
  type CharacterWithAccessPolicy,
} from "@/features/character";
import { ShelfStatus } from "@/features/common/shelf";
import { permissions } from "@/lib/route";

import { useCharactersInSeries } from "./use-characters";
interface CharacterToolbarProps {
  table?: Table<Character>;
  pagination?: React.ReactNode;
}
export function CharacterTableToolbar({ pagination }: CharacterToolbarProps) {
  const {
    characters,
    setShowSortCharacterModal,
    seriesId,
    seriesNo,
    seriesName,
  } = useCharactersInSeries();

  const { confirm } = useConfirmDialog();
  const [showBatchProgress, setShowBatchProgress] = useState(false);
  const [batchOperationType, setBatchOperationType] = useState<ShelfStatus>();

  const isAllListed = useMemo(() => {
    if (!characters.length) return true;
    return characters.every((character) => character.accessPolicy);
  }, [characters]);

  const isAllUnlisted = useMemo(() => {
    if (!characters.length) return true;
    return characters.every((character) => !character.accessPolicy);
  }, [characters]);

  const listedCount = useMemo(
    () => characters.filter((character) => character.accessPolicy).length,
    [characters],
  );

  // 筛选需要处理的角色
  const charactersToProcess = useMemo(() => {
    return batchOperationType === ShelfStatus.LIST
      ? characters.filter((character) => !character.accessPolicy)
      : characters.filter((character) => character.accessPolicy);
  }, [characters, batchOperationType]);

  const handleBatchShelf = async (operation: ShelfStatus) => {
    const operationName = operation === ShelfStatus.LIST ? "上架" : "下架";
    const description = `确认将该页角色全部从设备系列 ${seriesName} ${operationName}吗?`;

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
    <div className="bg-card border-border-table flex items-center justify-between border-b-[0.5px] p-4">
      <div className="flex items-center justify-center gap-3">
        <PermissionGuard requiredPermissions={[permissions.dcps.edit]}>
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
        <PermissionGuard requiredPermissions={[permissions.dcps.edit]}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Show role"
                className="gap-1.5 rounded-lg"
                variant="outline"
                disabled={!listedCount}
                onClick={() => {
                  setShowSortCharacterModal(true);
                }}
                size="sm"
              >
                <ArrowUpDown size={24} />
                <span>调整顺序</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {listedCount > 0
                ? "调整已上架角色展示顺序"
                : "仅可对已上架角色进行顺序调整"}
            </TooltipContent>
          </Tooltip>
        </PermissionGuard>
      </div>
      {pagination}
      <BatchProgress
        open={showBatchProgress}
        title={`${
          batchOperationType === ShelfStatus.UNLIST ? "角色下架" : "角色上架"
        }进度`}
        onClose={() => {
          setShowBatchProgress(false);
          setBatchOperationType(undefined);
        }}
        items={charactersToProcess}
        execute={async (item: CharacterWithAccessPolicy, index: number) => {
          if (batchOperationType === ShelfStatus.LIST) {
            await createAccessPolicyInSeries(
              item,
              seriesId,
              seriesNo,
              dayjs().unix() + index,
            );
          } else {
            await deleteAccessPolicyInSeries(item, seriesId);
          }
        }}
        concurrency={5}
        showCancelButton={false}
      />
    </div>
  );
}
