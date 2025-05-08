import { Button } from "@repo/ui/button";
import { FormLabel } from "@repo/ui/form";
import { FormInput } from "@repo/ui/forms";
import { X } from "@repo/ui/icons";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";

import { FormContainer, FormItem, FormLayout } from "@/components/edit-form";

import { useCharacter } from "./use-character";

export function CreateCharacterModal() {
  const { createRef, createControl, handleCreateCharacter, isLoading } =
    useCharacter();

  return (
    <Modal backdrop ref={createRef}>
      <form onSubmit={handleCreateCharacter}>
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
          <Button
            color="primary"
            disabled={isLoading}
            loading={isLoading}
            size="sm"
            type="submit"
          >
            确定
          </Button>
        </ModalActions>
      </form>
    </Modal>
  );
}
