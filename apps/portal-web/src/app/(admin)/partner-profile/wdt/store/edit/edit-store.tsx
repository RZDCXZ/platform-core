"use client";

import React from "react";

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

import { getEditStoreColumns } from "./columns";
import { useEditPortalStoreList } from "./use-edit-store";

export function EditPortalStoreList() {
  const {
    handleUpdateStore,
    handleDelete,
    showDeleteConfirmation,
    deleteConfirmationRef,
    toBeDelete,
    isLoading,
    storeList,
    handleCreateStore,
    control,
    createRef,
    resellers,
  } = useEditPortalStoreList();

  const columns = getEditStoreColumns({
    handleUpdate: handleUpdateStore,
    onDelete: showDeleteConfirmation,
    resellers,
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
              data={storeList}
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
          您即将删除店铺 <b>{toBeDelete?.name}</b>。您确定要继续吗？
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
        <form onSubmit={handleCreateStore}>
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
          <ModalHeader className="font-bold">创建店铺</ModalHeader>
          <ModalBody>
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
