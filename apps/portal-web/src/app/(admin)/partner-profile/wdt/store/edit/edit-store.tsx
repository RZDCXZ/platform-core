"use client";

import { FormLabel } from "@repo/ui/form";
import { FormInput, FormSelect } from "@repo/ui/forms";
import { Loader2, Plus } from "lucide-react";
import React from "react";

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

import { getEditStoreColumns } from "./columns";
import { useEditPortalStoreList } from "./use-edit-store";

export function EditPortalStoreList() {
  const {
    handleUpdateStore,
    handleDelete,
    showDeleteConfirmation,
    toBeDelete,
    isLoading,
    storeList,
    handleCreateStore,
    control,
    resellers,
    showCreateModal,
    setShowCreateModal,
  } = useEditPortalStoreList();

  const columns = getEditStoreColumns({
    handleUpdate: handleUpdateStore,
    onDelete: showDeleteConfirmation,
    resellers,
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
              data={storeList}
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
              您即将删除店铺 <b>{toBeDelete?.name}</b>。您确定要继续吗？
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
          <form onSubmit={handleCreateStore}>
            <DialogHeader>
              <DialogTitle>创建店铺</DialogTitle>
              <FormLayout>
                <FormContainer className="gap-8">
                  <FormItem>
                    <FormLabel htmlFor="name" title="店铺名" />
                    <FormInput
                      className="w-full !border-0 focus:!outline-0"
                      control={control}
                      id="name"
                      name="name"
                      placeholder="店铺名"
                      size="sm"
                    />
                  </FormItem>
                  <FormItem>
                    <FormLabel htmlFor="reseller" title="经销商" />
                    <FormSelect
                      className="w-full border-0 text-base"
                      control={control}
                      id="reseller"
                      instanceId="reseller"
                      name="reseller"
                      options={resellers}
                      placeholder="经销商"
                      size="sm"
                    />
                  </FormItem>
                  <FormItem>
                    <FormLabel htmlFor="outboundType" title="销售类型" />
                    <FormSelect
                      className="w-full border-0 text-base"
                      control={control}
                      id="outboundType"
                      instanceId="outboundType"
                      name="outboundType"
                      options={[
                        { label: "零售", value: "RETAIL" },
                        { label: "批发", value: "WHOLESALE" },
                      ]}
                      placeholder="销售类型"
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
