"use client";

import { Button } from "@repo/ui/button";
import { Card, CardBody } from "@repo/ui/cards";
import { ControlledDataTable } from "@repo/ui/data-table";
import { FormLabel } from "@repo/ui/form";
import { FormInput, FormSelect, FormTextarea } from "@repo/ui/forms";
import { Plus, X } from "@repo/ui/icons";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";

import { FormContainer, FormItem, FormLayout } from "@/components/edit-form";
import { PermissionGuard } from "@/components/permission-guard";
import { stringToSortingState } from "@/helpers/search";
import { permissions } from "@/lib/route";

import { useVoice } from "./use-voice";
import { getVoiceColumns } from "./voice-columns";

export function VoiceTable() {
  const {
    voices,
    handlePageChange,
    handleSortChange,
    total,
    pageIndex,
    pageSize,
    sorting,
    isLoading,
    handleUpdateVoice,
    ttsModelOptions,
    createRef,
    canDelete,
    showDeleteConfirm,
    deleteConfirmRef,
    toBeDelete,
    handleDelete,
    control,
    handleCreateVoice,
  } = useVoice();
  const voiceColumns = getVoiceColumns({
    handleUpdate: handleUpdateVoice,
    ttsModelOptions,
    canDelete,
    onDelete: showDeleteConfirm,
  });
  return (
    <>
      <Card className="flex flex-col flex-grow overflow-hidden">
        <CardBody className="h-full !pb-0">
          <div className="flex justify-end flex-none">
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
              columns={voiceColumns}
              data={voices}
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
          您即将删除声音 <b>{toBeDelete?.name}</b>。您确定要继续吗？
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
        <ModalHeader className="font-bold">创建声音</ModalHeader>
        <ModalBody>
          <FormLayout>
            <FormContainer className="gap-8">
              <FormItem>
                <FormLabel htmlFor="name" title="声音名称" />
                <FormInput
                  className="w-full !border-0 focus:!outline-0"
                  control={control}
                  id="name"
                  name="name"
                  placeholder="声音名称"
                  size="sm"
                />
              </FormItem>
              <FormItem>
                <FormLabel htmlFor="voicer" title="声音作者" />
                <FormInput
                  className="w-full !border-0 focus:!outline-0"
                  control={control}
                  id="voicer"
                  name="voicer"
                  placeholder="声音作者"
                  size="sm"
                />
              </FormItem>
              <FormItem>
                <FormLabel htmlFor="notes" title="配置参数" />
                <FormTextarea
                  className="w-full focus:!outline-0"
                  control={control}
                  id="parameter"
                  name="parameter"
                  placeholder="配置参数"
                  rows={5}
                  size="sm"
                />
              </FormItem>
              <FormItem>
                <FormLabel htmlFor="runParams" title="演示文本" />
                <FormTextarea
                  className="w-full focus:!outline-0"
                  control={control}
                  id="showcase"
                  name="showcase"
                  placeholder="演示文本"
                  rows={5}
                  size="sm"
                />
              </FormItem>
              <FormItem>
                <FormLabel htmlFor="ttsModelId" title="声音模型" />
                <FormSelect
                  className="w-full border-0 text-base"
                  control={control}
                  id="ttsModelId"
                  instanceId="ttsModelId"
                  name="ttsModelId"
                  options={ttsModelOptions}
                  placeholder="请选择声音模型"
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
          <Button color="primary" onClick={handleCreateVoice} size="sm">
            确定
          </Button>
        </ModalActions>
      </Modal>
    </>
  );
}
