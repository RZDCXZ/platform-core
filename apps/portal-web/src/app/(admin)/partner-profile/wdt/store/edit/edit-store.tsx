"use client";

import { Loader2, Plus, Check, X } from "lucide-react";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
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
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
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
    form,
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
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card border-separator flex flex-none justify-start border-b-[0.5px] p-4">
          <PermissionGuard
            requiredPermissions={[permissions.partnerProfile.create]}
          >
            <Button
              onClick={() => {
                setShowCreateModal(true);
              }}
              variant="outline"
              className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            >
              <Plus size={16} />
              新增店铺
            </Button>
          </PermissionGuard>
        </div>
        <div className="bg-card grow overflow-auto">
          <ControlledDataTable
            columns={columns}
            data={storeList}
            showPagination={false}
            tableScroll={false}
          />
        </div>
      </NakedCard>

      <AlertDialog open={!!toBeDelete}>
        <AlertDialogContent className="w-[460px] gap-0 px-5 py-0">
          <AlertDialogHeader className="gap-0">
            <AlertDialogTitle className="py-4 text-sm font-normal leading-5">
              确认删除
            </AlertDialogTitle>
            <AlertDialogDescription className="test-sm text-foreground py-5 leading-5">
              您即将删除店铺 <b>{toBeDelete?.name}</b>。您确定要继续吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3 py-3">
            <AlertDialogAction
              disabled={isLoading}
              onClick={handleDelete}
              className="w-[70px] cursor-pointer gap-1.5 rounded-lg text-xs leading-[18px]"
            >
              {isLoading ? (
                <Loader2 size={16} className="size-4 animate-spin" />
              ) : (
                <Check size={16} className="size-4" />
              )}
              确定
            </AlertDialogAction>
            <AlertDialogCancel
              className="w-[70px] cursor-pointer gap-1.5 rounded-lg text-xs leading-[18px]"
              onClick={() => {
                showDeleteConfirmation();
              }}
            >
              <X size={16} className="size-4" />
              取消
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog
        open={showCreateModal}
        onOpenChange={(open) => {
          if (!open) {
            form.reset();
          }
          setShowCreateModal(open);
        }}
      >
        <DialogContent className="bg-card gap-0 p-0">
          <DialogHeader className="border-border border-b-[0.5px] px-5 py-4">
            <DialogTitle className="text-sm font-normal">新增店铺</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={handleCreateStore}>
              <div className="border-border flex flex-col gap-6 border-b-[0.5px] p-5">
                <FormInput
                  label="店铺名"
                  placeholder="店铺名"
                  control={form.control}
                  name="name"
                />
                <FormCombobox
                  control={form.control}
                  name="reseller"
                  options={resellers}
                  placeholder="经销商"
                  label="经销商"
                  allowClear
                  searchAble
                  classNames="text-sm"
                  placeholderClassName="text-sm"
                />
                <FormCombobox
                  control={form.control}
                  name="outboundType"
                  options={[
                    { label: "零售", value: "RETAIL" },
                    { label: "批发", value: "WHOLESALE" },
                  ]}
                  placeholder="销售类型"
                  label="销售类型"
                  allowClear
                  placeholderClassName="text-sm"
                />
              </div>
              <DialogFooter className="gap-3 px-5 py-3">
                <Button
                  color="primary"
                  disabled={isLoading}
                  type="submit"
                  size="sm"
                  className="w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
                >
                  {isLoading ? (
                    <Loader2 size={16} className="size-4 animate-spin" />
                  ) : (
                    <Check size={16} className="size-4" />
                  )}
                  确定
                </Button>
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
                  >
                    <X size={16} className="size-4" />
                    取消
                  </Button>
                </DialogClose>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
