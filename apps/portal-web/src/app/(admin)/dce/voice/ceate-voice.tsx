"use client";

import { FormContainer, FormItem, FormLayout } from "@/components/edit-form";
import { Button } from "@repo/ui/button";
import { FormLabel } from "@repo/ui/form";
import { FormSelect, FormTextarea, FormInput } from "@repo/ui/forms";
import { X } from "@repo/ui/icons";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";
import { useVoice } from "./use-voice";

export function CreateVoiceModal() {
  const {
    createRef,
    control,
    handleCreateVoice,
    ttsModelOptions,
  } = useVoice();
  return (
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
          <Button color="error" data-cy="delete-confirmation-cancel" size="sm">
            取消
          </Button>
        </form>
        <Button color="primary" onClick={handleCreateVoice} size="sm">
          确定
        </Button>
      </ModalActions>
    </Modal>
  );
}
