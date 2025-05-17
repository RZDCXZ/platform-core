"use client";

import { Button } from "@repo/ui/button";
import { Card, CardBody } from "@repo/ui/cards";
import { ControlledDataTable } from "@repo/ui/data-table";
import { FormLabel } from "@repo/ui/form";
import { FormInput, FormSelect } from "@repo/ui/forms";
import { Plus, X } from "@repo/ui/icons";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";

import { FormContainer, FormItem, FormLayout } from "@/components/edit-form";
import { PermissionGuard } from "@/components/permission-guard";
import { FormUploadWithResource } from "@/components/upload-with-resource";
import { permissions } from "@/lib/route";

import { getPortalAppEditColumns } from "./columns";
import { useEditPortalAppList } from "./use-edit-app";

export function EditPortalAppList() {
  const {
    handleUpdateField,
    isLoading,
    appList,
    deleteConfirmationRef,
    toBeDelete,
    showDeleteConfirmation,
    handleDelete,
    createRef,
    handleCreatePortalApp,
    control,
    handleReorderField,
  } = useEditPortalAppList();

  const columns = getPortalAppEditColumns({
    handleUpdate: handleUpdateField,
    onDelete: showDeleteConfirmation,
  });

  return (
    <>
      <Card className="h-[94%]">
        <CardBody className="h-full">
          <div className="flex flex-none justify-end">
            <PermissionGuard
              requiredPermissions={[permissions.portalWebsiteConfig.create]}
            >
              <Button
                className="!no-underline"
                onClick={() => createRef.current?.showModal()}
                startIcon={<Plus size={16} />}
                variant="link"
              >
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
        </CardBody>
      </Card>
      <Modal backdrop ref={deleteConfirmationRef}>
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
        <ModalHeader className="font-bold">确认删除</ModalHeader>
        <ModalBody>
          您即将删除 Portal App <b>{toBeDelete?.name}</b>。您确定要继续吗？
        </ModalBody>
        <ModalActions>
          <form method="dialog">
            <Button
              color="error"
              data-cy="delete-confirmation-cancel"
              size="sm"
            >
              取消
            </Button>
          </form>
          <form method="dialog">
            <Button
              color="primary"
              data-cy="delete-confirmation"
              onClick={handleDelete}
              size="sm"
            >
              删除
            </Button>
          </form>
        </ModalActions>
      </Modal>
      <Modal backdrop ref={createRef} className="!overflow-visible">
        <form onSubmit={handleCreatePortalApp}>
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
          <ModalHeader className="font-bold">创建 Portal App</ModalHeader>
          <ModalBody>
            <FormLayout className="lg:grid-cols-2">
              <FormContainer className="gap-8">
                <FormItem>
                  <FormLabel htmlFor="icon" title="APP 图标" />
                  <FormUploadWithResource
                    accept="image/*"
                    allowedResourceTypes={["image/"]}
                    control={control}
                    dir="portal/settings"
                    listType="media"
                    mode="media"
                    name="icon"
                  />
                </FormItem>
                <FormItem>
                  <FormLabel htmlFor="name" title="名称" />
                  <FormInput
                    className="w-full !border-0 focus:!outline-0"
                    control={control}
                    id="name"
                    name="name"
                    placeholder="APP 名称"
                    size="sm"
                  />
                </FormItem>
                <FormItem>
                  <FormLabel htmlFor="appId" title="APP ID" />
                  <FormInput
                    className="w-full !border-0 focus:!outline-0"
                    control={control}
                    id="appId"
                    name="appId"
                    placeholder="APP ID"
                    size="sm"
                  />
                </FormItem>
                <FormItem>
                  <FormLabel htmlFor="notes" title="备注" />
                  <FormInput
                    className="w-full !border-0 focus:!outline-0"
                    control={control}
                    id="notes"
                    name="notes"
                    placeholder="备注"
                    size="sm"
                  />
                </FormItem>
                <FormItem>
                  <FormLabel htmlFor="runParams" title="APP Run Params" />
                  <FormInput
                    className="w-full !border-0 focus:!outline-0"
                    control={control}
                    id="runParams"
                    name="runParams"
                    placeholder="APP Run Params"
                    size="sm"
                  />
                </FormItem>
                <FormItem>
                  <FormLabel htmlFor="appPermId" title="APP Permission ID" />
                  <FormInput
                    className="w-full !border-0 focus:!outline-0"
                    control={control}
                    id="appPermId"
                    name="appPermId"
                    placeholder="APP Permission ID"
                    size="sm"
                  />
                </FormItem>
                <FormItem>
                  <FormLabel htmlFor="showInList" title="是否上线" />
                  <FormSelect
                    className="w-full border-0 text-base"
                    control={control}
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
              </FormContainer>
            </FormLayout>
          </ModalBody>
          <ModalActions>
            <form method="dialog">
              <Button
                color="error"
                data-cy="delete-confirmation-cancel"
                size="sm"
              >
                取消
              </Button>
            </form>
            <Button
              color="primary"
              data-cy="delete-confirmation"
              disabled={isLoading}
              onClick={handleCreatePortalApp}
              size="sm"
              type="submit"
            >
              确定
            </Button>
          </ModalActions>
        </form>
      </Modal>
    </>
  );
}
