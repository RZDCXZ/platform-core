import { Button } from "@repo/ui/button";
import { FormLabel } from "@repo/ui/form";
import { FormInput, FormSelect } from "@repo/ui/forms";
import { X } from "@repo/ui/icons";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";

import { useTrigger } from "@/app/(admin)/dce/character/trigger-info/use-trigger";
import { FormContainer, FormItem, FormLayout } from "@/components/edit-form";

export function CreateTriggerModal() {
  const {
    createTriggerRef,
    createControl,
    handleCreateTrigger,
    triggerOptions,
    isLoading,
  } = useTrigger();
  return (
    <Modal backdrop ref={createTriggerRef} className="!overflow-visible">
      <form onSubmit={handleCreateTrigger}>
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
        <ModalHeader className="font-bold">创建触发器</ModalHeader>
        <ModalBody>
          <FormLayout>
            <FormContainer className="gap-8">
              <FormItem>
                <FormLabel htmlFor="key" title="唯一 KEY" />
                <FormInput
                  className="w-full !border-0 focus:!outline-0"
                  control={createControl}
                  id="key"
                  name="key"
                  placeholder="请输入"
                  size="sm"
                />
              </FormItem>
              <FormItem>
                <FormLabel htmlFor="type" title="触发器类型" />
                <FormSelect
                  className="w-full !border-0 focus:!outline-0"
                  control={createControl}
                  id="type"
                  name="type"
                  instanceId="type"
                  options={triggerOptions}
                  placeholder="请输入"
                  size="sm"
                />
              </FormItem>
              <FormItem>
                <FormLabel htmlFor="description" title="触发器描述" />
                <FormInput
                  className="w-full !border-0 focus:!outline-0"
                  control={createControl}
                  id="description"
                  name="description"
                  placeholder="请输入"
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
