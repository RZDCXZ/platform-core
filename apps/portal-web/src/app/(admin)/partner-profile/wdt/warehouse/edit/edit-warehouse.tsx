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
import { permissions } from "@/lib/route";

import { getEditWarehouseColumns } from "./columns";
import { useEditPortalWarehouseList } from "./use-edit-warehouse";

export function EditPortalWarehouseList() {
  const {
    handleUpdateWarehouse,
    handleDelete,
    showDeleteConfirmation,
    deleteConfirmationRef,
    toBeDelete,
    isLoading,
    warehouseList,
    handleCreateWarehouse,
    control,
    createRef,
  } = useEditPortalWarehouseList();

  const columns = getEditWarehouseColumns({
    handleUpdate: handleUpdateWarehouse,
    onDelete: showDeleteConfirmation,
  });

  return (
    <>
      <Card className="h-full">
        <CardBody className="h-full">
          <div className="flex justify-end flex-none">
            <PermissionGuard
              requiredPermissions={[permissions.partnerProfile.create]}
            >
              <Button
                className="!no-underline !outline-none"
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
              data={warehouseList}
              loading={isLoading}
              showPagination={false}
              tableScroll={false}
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
          您即将删除仓库 <b>{toBeDelete?.name}</b>。您确定要继续吗？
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
        <form onSubmit={handleCreateWarehouse}>
          <form method="dialog">
            <Button
              aria-label="Close modal"
              className="absolute right-2 top-2 !outline-none"
              color="ghost"
              shape="circle"
              size="sm"
            >
              <X className="h-4" />
            </Button>
          </form>
          <ModalHeader className="font-bold">创建仓库</ModalHeader>
          <ModalBody>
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
