"use client";

import { FormLabel } from "@repo/ui/form";
import { FormSelect } from "@repo/ui/forms";
import { Loader2, Plus } from "lucide-react";

import { ControlledDataTable } from "@/components/data-table";
import { FormItem } from "@/components/edit-form";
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
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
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
  } = useEditPortalAppList();

  const columns = getPortalAppEditColumns({
    handleUpdate: handleUpdateField,
    onDelete: showDeleteConfirmation,
  });

  return (
    <>
      <Card className="h-[94%]">
        <CardContent className="h-full">
          <div className="flex flex-none justify-end">
            <PermissionGuard
              requiredPermissions={[permissions.portalWebsiteConfig.create]}
            >
              <Button
                className="!no-underline"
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
              data={appList}
              showPagination={false}
              tableScroll={false}
              canDrag
              onRowDragEnd={handleReorderField}
            />
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={!!toBeDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              您即将删除 Portal App <b>{toBeDelete?.name}</b>。您确定要继续吗？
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
            <AlertDialogAction onClick={handleDelete}>删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent>
          <Form {...form}>
            <form onSubmit={handleCreatePortalApp}>
              <DialogHeader>
                <DialogTitle>创建 Portal App</DialogTitle>
                <FormItem>
                  <FormLabel htmlFor="icon" title="APP 图标" />
                  <FormUploadWithResource
                    accept="image/*"
                    allowedResourceTypes={["image/"]}
                    control={form.control}
                    dir="portal/settings"
                    listType="media"
                    mode="media"
                    name="icon"
                  />
                </FormItem>
                <FormInput
                  name="name"
                  placeholder="APP 名称"
                  label="APP 名称"
                  control={form.control}
                />
                <FormInput
                  name="appId"
                  placeholder="APP ID"
                  label="APP ID"
                  control={form.control}
                />
                <FormInput
                  name="notes"
                  placeholder="备注"
                  label="备注"
                  control={form.control}
                />
                <FormInput
                  name="runParams"
                  placeholder="APP Run Params"
                  label="APP Run Params"
                  control={form.control}
                />
                <FormInput
                  name="appPermId"
                  placeholder="APP Permission ID"
                  label="APP Permission ID"
                  control={form.control}
                />
                <FormItem>
                  <FormLabel htmlFor="showInList" title="是否上线" />
                  <FormSelect
                    className="w-full border-0 text-base"
                    control={form.control}
                    id="showInList"
                    instanceId="showInList"
                    name="showInList"
                    options={[
                      { label: "是", value: "true" },
                      { label: "否", value: "false" },
                    ]}
                    placeholder="是否上线"
                    size="sm"
                  />
                </FormItem>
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
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
