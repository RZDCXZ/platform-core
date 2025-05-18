"use client";

import { getCharacterColumns } from "@/app/(admin)/dcpam/partners/[id]/characters/character-columns";
import { useCharacters } from "@/app/(admin)/dcpam/partners/[id]/characters/use-characters";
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
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { type Character } from "@/features/character";
import { stringToSortingState } from "@/helpers/search";
import { permissions } from "@/lib/route";

import { CharacterInfo } from "./character-info";

function CharacterTable() {
  const {
    scope,
    characters,
    showCharacterInfo,
    setShowCharacterInfo,
    characterInfo,
    setCharacterInfo,
    showAccessPolicyOperation,
    showAccessPolicyOptionModal,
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
    isAllListed,
    isAllUnlisted,
    isDisabled,
  } = useCharacters();

  const characterColumns = getCharacterColumns({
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
                ? `确认将 ${characterInfo.name} 这个角色从企业 ${scope} 下架吗?`
                : `确认将 ${characterInfo?.name} 这个角色上架至企业 ${scope} 吗?`}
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
                ? `确认将这 ${amount} 个角色从企业 ${scope} 下架吗?`
                : `确认将这 ${amount} 个角色上架至企业 ${scope} 吗?`}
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
    </>
  );
}

export { CharacterTable };
