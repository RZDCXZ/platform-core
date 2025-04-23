"use client";

import { useMemo } from "react";

import { Button } from "@repo/ui/button";
import { Card, CardBody } from "@repo/ui/cards";
import { ControlledDataTable } from "@repo/ui/data-table";
import { FormLabel } from "@repo/ui/form";
import { FormInput } from "@repo/ui/forms";
import { Plus, X } from "@repo/ui/icons";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";

import CharacterTab from "@/app/(admin)/dce/character/[type]/character-tab";
import { useCharacter } from "@/app/(admin)/dce/character/[type]/use-character";
import { FormContainer, FormItem, FormLayout } from "@/components/edit-form";
import { PermissionGuard } from "@/components/permission-guard";
import { stringToSortingState } from "@/helpers/search";
import { permissions } from "@/lib/route";

import { getBaseInfoColumns, getTechInfoColumns } from "./character-columns";
import { DceCharacterPage } from "./type";

export function CharacterTable() {
  const {
    type,
    characters,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    deleteConfirmRef,
    toBeDelete,
    handleDelete,
    showDeleteConfirm,
    canDelete,
    handleUpdateCharacter,
    tunedLlmOptions,
    tagOptions,
    seriesOptions,
    voiceOptions,
    createRef,
    isLoading,
    createControl,
    handleCreateCharacter,
  } = useCharacter();

  const columns = useMemo(() => {
    if (type === DceCharacterPage.BASE_INFO) {
      return getBaseInfoColumns({
        handleUpdate: handleUpdateCharacter,
        tagOptions,
        canDelete,
        onDelete: showDeleteConfirm,
        seriesOptions,
      });
    }
    return getTechInfoColumns({
      handleUpdate: handleUpdateCharacter,
      canDelete,
      onDelete: showDeleteConfirm,
      tunedLlmOptions,
      voiceOptions,
    });
  }, [
    canDelete,
    handleUpdateCharacter,
    seriesOptions,
    showDeleteConfirm,
    tagOptions,
    tunedLlmOptions,
    type,
    voiceOptions,
  ]);

  return (
    <>
      <Card className="flex flex-col flex-grow overflow-hidden">
        <CardBody className="h-full !pb-0">
          <div className="flex justify-between items-center flex-none">
            <CharacterTab />
            <PermissionGuard requiredPermissions={[permissions.dce.create]}>
              <Button
                className="!no-underline "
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
              data={characters}
              loading={isLoading}
              onPageChange={handlePageChange}
              onSortChange={handleSortChange}
              pageIndex={pageIndex}
              pageSize={pageSize}
              sorting={sorting ? stringToSortingState(sorting) : []}
              tableScroll={false}
              total={total}
            />
          </div>
        </CardBody>
      </Card>
      <Modal backdrop ref={deleteConfirmRef}>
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
          您即将删除角色 <b>{toBeDelete?.name}</b>。您确定要继续吗？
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
      <Modal backdrop ref={createRef}>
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
        <ModalHeader className="font-bold">创建角色</ModalHeader>
        <ModalBody>
          <FormLayout>
            <FormContainer className="gap-8">
              <FormItem>
                <FormLabel htmlFor="name" title="角色名称" />
                <FormInput
                  className="w-full !border-0 focus:!outline-0"
                  control={createControl}
                  id="name"
                  name="name"
                  placeholder="角色名称"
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
          <Button color="primary" onClick={handleCreateCharacter} size="sm">
            确定
          </Button>
        </ModalActions>
      </Modal>
    </>
  );
}
