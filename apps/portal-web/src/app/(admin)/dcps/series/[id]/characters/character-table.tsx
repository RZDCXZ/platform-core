"use client";

import { ControlledDataTable } from "@repo/ui/data-table";
import { X, ArrowUpDown } from "@repo/ui/icons";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";

import { CharacterInfo } from "@/app/(admin)/dcpam/partners/[id]/characters/character-info";
import { SortList } from "@/app/(admin)/dcps/series/[id]/characters/sort-list";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { stringToSortingState } from "@/helpers/search";
import { permissions } from "@/lib/route";

import { getCharacterColumnsInSeries } from "./character-columns";
import { useCharactersInSeries } from "./use-characters";

function CharacterTableInSeries() {
  const {
    seriesName,
    characters,
    showCharacterInfo,
    characterInfoRef,
    characterInfo,
    accessPolicyOperationRef,
    showAccessPolicyOperation,
    handleSetPolicy,
    showAllAccessPolicyOperation,
    handleSetAllPolicies,
    batchOperationType,
    allAccessPolicyOperationRef,
    tableInstance,
    amount,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
    sortCharacterRef,
    showSortCharacterModal,
    handleSetDisplayOrder,
    resetSortList,
    isAllListed,
    isAllUnlisted,
    listedCount,
    isDisabled,
  } = useCharactersInSeries();

  const characterColumns = getCharacterColumnsInSeries({
    onShowDetail: showCharacterInfo,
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
                      onClick={showSortCharacterModal}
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
      <Modal
        backdrop
        className="!max-h-[715px] !w-[650px] !max-w-[650px] overflow-auto"
        ref={characterInfoRef}
      >
        <form method="dialog">
          <Button
            aria-label="Close modal"
            className="absolute right-2 top-2"
            color="ghost"
            size="sm"
          >
            <X className="h-4" />
          </Button>
        </form>
        <ModalHeader className="font-bold">角色详情</ModalHeader>
        <ModalBody>
          <CharacterInfo character={characterInfo} />
        </ModalBody>
      </Modal>
      <Modal backdrop ref={accessPolicyOperationRef}>
        <form method="dialog">
          <Button
            aria-label="Close modal"
            className="absolute right-2 top-2"
            color="ghost"
            size="sm"
          >
            <X className="h-4" />
          </Button>
        </form>
        <ModalHeader className="font-bold">
          {characterInfo?.accessPolicy ? "角色下架确认" : "角色上架确认"}
        </ModalHeader>
        <ModalBody>
          {characterInfo?.accessPolicy
            ? `确认将 ${characterInfo.name} 这个角色从设备系列 ${seriesName} 下架吗?`
            : `确认将 ${characterInfo?.name} 这个角色上架至设备系列 ${seriesName} 吗?`}
        </ModalBody>
        <ModalActions>
          <form method="dialog">
            <Button color="error" data-cy="delete-namespace-cancel" size="sm">
              取消
            </Button>
          </form>
          <form method="dialog">
            <Button
              color="primary"
              data-cy="delete-namespace-confirm"
              onClick={handleSetPolicy}
              size="sm"
            >
              确认
            </Button>
          </form>
        </ModalActions>
      </Modal>
      <Modal backdrop ref={allAccessPolicyOperationRef}>
        <form method="dialog">
          <Button
            aria-label="Close modal"
            className="absolute right-2 top-2"
            color="ghost"
            size="sm"
          >
            <X className="h-4" />
          </Button>
        </form>
        <ModalHeader className="font-bold">
          {batchOperationType === "remove" ? "角色下架确认" : "角色上架确认"}
        </ModalHeader>
        <ModalBody>
          {batchOperationType === "remove"
            ? `确认将这 ${amount} 个角色从设备系列 ${seriesName} 下架吗?`
            : `确认将这 ${amount} 个角色上架至设备系列 ${seriesName} 吗?`}
        </ModalBody>
        <ModalActions>
          <form method="dialog">
            <Button color="error" data-cy="delete-namespace-cancel" size="sm">
              取消
            </Button>
          </form>
          <form method="dialog">
            <Button
              color="primary"
              data-cy="delete-namespace-confirm"
              onClick={handleSetAllPolicies}
              size="sm"
            >
              确认
            </Button>
          </form>
        </ModalActions>
      </Modal>
      <Modal
        backdrop
        className="overflow-hidden"
        onClose={() => {
          resetSortList();
        }}
        ref={sortCharacterRef}
      >
        <form method="dialog">
          <Button
            aria-label="Close modal"
            className="absolute right-2 top-2"
            color="ghost"
            size="sm"
          >
            <X className="h-4" />
          </Button>
        </form>
        <ModalHeader className="font-bold">上架角色排序</ModalHeader>
        <ModalBody>
          <SortList />
        </ModalBody>
        <ModalActions>
          <form method="dialog">
            <Button color="error" data-cy="delete-namespace-cancel" size="sm">
              取消
            </Button>
          </form>
          <form method="dialog">
            <Button
              color="primary"
              data-cy="delete-namespace-confirm"
              onClick={handleSetDisplayOrder}
              size="sm"
            >
              确认
            </Button>
          </form>
        </ModalActions>
      </Modal>
    </>
  );
}

export { CharacterTableInSeries };
