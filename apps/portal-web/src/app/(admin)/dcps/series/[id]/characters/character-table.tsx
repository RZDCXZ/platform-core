"use client";

import { ArrowUpDown } from "@repo/ui/icons";

import { CharacterInfo } from "@/app/(admin)/dcpam/partners/[id]/characters/character-info";
import { SortList } from "@/app/(admin)/dcps/series/[id]/characters/sort-list";
import { ControlledDataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { type Character } from "@/features/character";
import { stringToSortingState } from "@/helpers/search";
import { permissions } from "@/lib/route";

import { getCharacterColumnsInSeries } from "./character-columns";
import { useCharactersInSeries } from "./use-characters";

function CharacterTableInSeries() {
  const {
    seriesName,
    characters,
    showCharacterInfo,
    setShowCharacterInfo,
    setCharacterInfo,
    characterInfo,
    showAccessPolicyOptionModal,
    showAccessPolicyOperation,
    handleSetPolicy,
    showAllAccessPolicyOperation,
    handleSetAllPolicies,
    batchOperationType,
    showAllAccessPolicyOptionModal,
    tableInstance,
    amount,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
    setShowSortCharacterModal,
    showSortCharacterModal,
    handleSetDisplayOrder,
    resetSortList,
    isAllListed,
    isAllUnlisted,
    listedCount,
    isDisabled,
  } = useCharactersInSeries();

  const characterColumns = getCharacterColumnsInSeries({
    onShowDetail: (character: Character) => {
      setShowCharacterInfo(true);
      setCharacterInfo(character);
    },
    onSetPolicy: showAccessPolicyOperation,
    isDisabled,
  });

  return (
    <>
      <Card>
        <CardContent>
          <PermissionGuard requiredPermissions={[permissions.dcps.edit]}>
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-3" />
              <div className="inline-flex items-center gap-3">
                <Tooltip>
                  <TooltipTrigger>
                    <Button
                      aria-label="Show role"
                      color="ghost"
                      disabled={!listedCount}
                      onClick={() => {
                        setShowSortCharacterModal(true);
                      }}
                      size="sm"
                    >
                      <ArrowUpDown size={24} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>
                      {listedCount > 0
                        ? "调整已上架角色展示顺序"
                        : "仅可对已上架角色进行顺序调整"}
                    </p>
                  </TooltipContent>
                </Tooltip>

                <Button
                  className="hidden md:flex"
                  color="primary"
                  disabled={isAllListed}
                  onClick={() => {
                    showAllAccessPolicyOperation("put");
                  }}
                  size="sm"
                >
                  <span>该页全上架</span>
                </Button>
                <Button
                  className="hidden md:flex"
                  color="primary"
                  disabled={isAllUnlisted}
                  onClick={() => {
                    showAllAccessPolicyOperation("remove");
                  }}
                  size="sm"
                >
                  <span>该页全下架</span>
                </Button>
              </div>
            </div>
          </PermissionGuard>
          <ControlledDataTable
            columns={characterColumns}
            data={characters}
            loading={false}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            ref={tableInstance}
            sorting={sorting ? stringToSortingState(sorting) : []}
            total={total}
          />
        </CardContent>
      </Card>
      <Dialog open={showCharacterInfo} onOpenChange={setShowCharacterInfo}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>角色详情</DialogTitle>
            <CharacterInfo character={characterInfo} />
          </DialogHeader>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showAccessPolicyOptionModal}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {characterInfo?.accessPolicy ? "角色下架确认" : "角色上架确认"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {characterInfo?.accessPolicy
                ? `确认将 ${characterInfo.name} 这个角色从设备系列 ${seriesName} 下架吗?`
                : `确认将 ${characterInfo?.name} 这个角色上架至设备系列 ${seriesName} 吗?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                showAccessPolicyOperation();
              }}
            >
              取消
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleSetPolicy}>
              确认
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showAllAccessPolicyOptionModal}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {batchOperationType === "remove"
                ? "角色下架确认"
                : "角色上架确认"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {batchOperationType === "remove"
                ? `确认将这 ${amount} 个角色从设备系列 ${seriesName} 下架吗?`
                : `确认将这 ${amount} 个角色上架至设备系列 ${seriesName} 吗?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                showAllAccessPolicyOperation();
              }}
            >
              取消
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleSetAllPolicies}>
              确认
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog
        open={showSortCharacterModal}
        onOpenChange={() => {
          setShowSortCharacterModal(false);
          resetSortList();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>上架角色排序</DialogTitle>
            <SortList />
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                取消
              </Button>
            </DialogClose>
            <Button type="button" onClick={handleSetDisplayOrder}>
              确认
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export { CharacterTableInSeries };
