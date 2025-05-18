"use client";

import { FormLabel } from "@repo/ui/form";
import { FormInput, FormSelect } from "@repo/ui/forms";
import { Loader2, Plus } from "lucide-react";

import { ControlledDataTable } from "@/components/data-table";
import { FormContainer, FormItem, FormLayout } from "@/components/edit-form";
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
import { permissions } from "@/lib/route";

import { getEditWarehouseColumns } from "./columns";
import { useEditPortalWarehouseList } from "./use-edit-warehouse";

export function EditPortalWarehouseList() {
  const {
    handleUpdateWarehouse,
    handleDelete,
    showDeleteConfirmation,
    toBeDelete,
    isLoading,
    warehouseList,
    handleCreateWarehouse,
    control,
    showCreateModal,
    setShowCreateModal,
  } = useEditPortalWarehouseList();

  const columns = getEditWarehouseColumns({
    handleUpdate: handleUpdateWarehouse,
    onDelete: showDeleteConfirmation,
  });

  return (
    <>
      <Card className="h-full">
        <CardContent className="h-full">
          <div className="flex flex-none justify-end">
            <PermissionGuard
              requiredPermissions={[permissions.partnerProfile.create]}
            >
              <Button
                className="!no-underline !outline-none"
                onClick={() => {
                  setShowCreateModal(true);
                }}
                variant="link"
              >
                <Plus size={16} />
                新增
              </Button>
            </PermissionGuard>
          </div>

          <div className="flex-1 overflow-auto">
            <ControlledDataTable
              columns={columns}
              data={warehouseList}
              showPagination={false}
              tableScroll={false}
            />
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={!!toBeDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              您即将删除仓库 <b>{toBeDelete?.name}</b>。您确定要继续吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                showDeleteConfirmation();
              }}
            >
              取消
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>确认</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent>
          <form onSubmit={handleCreateWarehouse}>
            <DialogHeader>
              <DialogTitle>创建仓库</DialogTitle>
              <FormLayout>
                <FormContainer className="gap-8">
                  <FormItem>
                    <FormLabel htmlFor="name" title="仓库名" />
                    <FormInput
                      className="w-full !border-0 focus:!outline-0"
                      control={control}
                      id="name"
                      name="name"
                      placeholder="仓库名"
                      size="sm"
                    />
                  </FormItem>
                  <FormItem>
                    <FormLabel htmlFor="type" title="仓库属性" />
                    <FormSelect
                      className="w-full border-0 text-base"
                      control={control}
                      id="type"
                      instanceId="type"
                      name="type"
                      options={[
                        { label: "普通仓", value: "NORMAL" },
                        { label: "售后仓", value: "AFTER_SALE" },
                      ]}
                      placeholder="仓库属性"
                      size="sm"
                    />
                  </FormItem>
                </FormContainer>
              </FormLayout>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary">
                  取消
                </Button>
              </DialogClose>
              <Button
                color="primary"
                disabled={isLoading}
                size="sm"
                type="submit"
              >
                {isLoading ? <Loader2 className="mr-2 animate-spin" /> : null}
                确定
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
