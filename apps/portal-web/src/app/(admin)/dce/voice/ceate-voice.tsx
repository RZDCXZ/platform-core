"use client";

import { FormContainer, FormItem, FormLayout } from "@/components/edit-form";
import { Button } from "@repo/ui/button";
import { FormLabel } from "@repo/ui/form";
import { FormSelect, FormTextarea, FormInput } from "@repo/ui/forms";
import { X } from "@repo/ui/icons";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";
import { useVoice } from "./use-voice";

export function CreateVoiceModal() {
  const { createRef, control, handleCreateVoice, isLoading } = useVoice();
  return (
    <Modal backdrop ref={createRef}>
      <form onSubmit={handleCreateVoice}>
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
          <Button color="primary" disabled={isLoading} size="sm" type="submit">
            确定
          </Button>
        </ModalActions>
      </form>
    </Modal>
  );
}
