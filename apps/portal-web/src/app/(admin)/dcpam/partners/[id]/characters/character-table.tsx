"use client";

import { Button } from "@repo/ui/button";
import { Card, CardBody } from "@repo/ui/cards";
import { ControlledDataTable } from "@repo/ui/data-table";
import { X } from "@repo/ui/icons";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";

import { getCharacterColumns } from "@/app/(admin)/dcpam/partners/[id]/characters/character-columns";
import { useCharacters } from "@/app/(admin)/dcpam/partners/[id]/characters/use-characters";
import { PermissionGuard } from "@/components/permission-guard";
import { stringToSortingState } from "@/helpers/search";
import { permissions } from "@/lib/route";

import { CharacterInfo } from "./character-info";

function CharacterTable() {
  const {
    scope,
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
    isAllListed,
    isAllUnlisted,
    isDisabled,
  } = useCharacters();

  const characterColumns = getCharacterColumns({
    onShowDetail: showCharacterInfo,
    onSetPolicy: showAccessPolicyOperation,
    isDisabled,
  });

  return (
    <>
      <Card>
        <CardBody>
          <PermissionGuard requiredPermissions={[permissions.dcpam.edit]}>
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-3" />
              <div className="inline-flex items-center gap-3">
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
        </CardBody>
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
            shape="circle"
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
            shape="circle"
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
            ? `确认将 ${characterInfo.name} 这个角色从企业 ${scope} 下架吗?`
            : `确认将 ${characterInfo?.name} 这个角色上架至企业 ${scope} 吗?`}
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
            shape="circle"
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
            ? `确认将这 ${amount} 个角色从企业 ${scope} 下架吗?`
            : `确认将这 ${amount} 个角色上架至企业 ${scope} 吗?`}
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
    </>
  );
}

export { CharacterTable };
