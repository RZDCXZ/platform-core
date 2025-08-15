"use client";

import { Check, Loader2, Plus, X } from "lucide-react";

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
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { FormUploadWithResource } from "@/components/upload-with-resource";
import { permissions } from "@/lib/route";

import { getPortalAppEditColumns } from "./columns";
import { useEditPortalAppList } from "./use-edit-app";

export function EditPortalAppList() {
  const {
    handleUpdateField,
    isLoading,
    appList,
    toBeDelete,
    showDeleteConfirmation,
    handleDelete,
    showCreateModal,
    setShowCreateModal,
    handleCreatePortalApp,
    form,
    handleReorderField,
    showAppInfo,
    showInListModal,
    setShowInListModal,
    appInfo,
    handleShowInList,
    canEdit,
  } = useEditPortalAppList();

  const columns = getPortalAppEditColumns({
    handleUpdate: handleUpdateField,
    onDelete: showDeleteConfirmation,
    handleShowInList: showAppInfo,
    canEdit,
  });

  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card border-separator flex flex-none justify-start border-b-[0.5px] p-4">
          <PermissionGuard
            requiredPermissions={[permissions.portalWebsiteConfig.create]}
          >
            <Button
              onClick={() => {
                setShowCreateModal(true);
              }}
              variant="outline"
              className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            >
              <Plus size={16} />
              新增APP
            </Button>
          </PermissionGuard>
        </div>
        <div className="bg-card grow overflow-auto">
          <ControlledDataTable
            columns={columns}
            data={appList}
            showPagination={false}
            tableScroll={false}
            canDrag
            context={{ disableEdit: !canEdit }}
            onRowDragEnd={handleReorderField}
          />
        </div>
      </NakedCard>

      <AlertDialog open={!!toBeDelete}>
        <AlertDialogContent className="w-[460px] gap-0 px-5 py-0">
          <AlertDialogHeader className="gap-0">
            <AlertDialogTitle className="py-4 text-sm font-normal leading-5">
              确认删除
            </AlertDialogTitle>
            <AlertDialogDescription className="test-sm text-foreground min-h-[100px] py-5 leading-5">
              您即将删除 Portal App <b>{toBeDelete?.name}</b>。您确定要继续吗？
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
            <DialogTitle className="text-sm font-normal">新增APP</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={handleCreatePortalApp} className="contents" >
              <DialogBody className="p-0" >
                <div className="border-border flex flex-col gap-6 border-b-[0.5px] p-5">
                  <FormUploadWithResource
                    accept="image/*"
                    allowedResourceTypes={["image"]}
                    control={form.control}
                    dir="portal/settings"
                    listType="media"
                    mode="media"
                    name="icon"
                    label="APP 图标"
                    uploadItemClassName="size-24"
                  />
                  <FormInput
                    name="name"
                    placeholder="请输入"
                    label="APP 名称"
                    control={form.control}
                  />
                  <FormInput
                    name="appId"
                    placeholder="请输入"
                    label="APP ID"
                    control={form.control}
                  />
                  <FormInput
                    name="notes"
                    placeholder="请输入"
                    label="备注"
                    control={form.control}
                  />
                  <FormInput
                    name="runParams"
                    placeholder="请输入"
                    label="APP Run Params"
                    control={form.control}
                  />
                  <FormInput
                    name="appPermId"
                    placeholder="请输入"
                    label="APP Permission ID"
                    control={form.control}
                  />
                  <FormCombobox
                    control={form.control}
                    name="showInList"
                    options={[
                      { label: "是", value: "true" },
                      { label: "否", value: "false" },
                    ]}
                    placeholder="请选择"
                    label="是否上线"
                    allowClear
                    placeholderClassName="text-sm"
                  />
                </div>
              </DialogBody>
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

      <AlertDialog open={showInListModal}>
        <AlertDialogContent className="p-0">
          <AlertDialogHeader>
            <AlertDialogTitle className="border-separate border-b-[0.5px] px-5 py-4 text-sm">
              {appInfo?.showInList ? "下架确认" : "上架确认"}
            </AlertDialogTitle>
            <AlertDialogDescription className="px-5 py-3">
              {appInfo?.showInList
                ? `确认将 ${appInfo?.name} 下架吗？`
                : `确认将 ${appInfo?.name} 上架吗？`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="border-separate gap-3 border-t-[0.5px] px-5 py-3">
            <AlertDialogAction
              onClick={handleShowInList}
              className="rounded-lg"
            >
              <Check size={16} />
              确认
            </AlertDialogAction>
            <AlertDialogCancel
              className="rounded-lg"
              onClick={() => setShowInListModal(false)}
            >
              <X size={16} />
              取消
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
