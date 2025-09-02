import { Check, Loader2, X } from "lucide-react";

import { useTrigger } from "@/app/(admin)/dce/character/use-trigger";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";

export function CreateTriggerModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    createForm,
    handleCreateTrigger,
    triggerOptions,
    isLoading,
  } = useTrigger();
  return (
    <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
      <DialogContent className="bg-card gap-0 p-0 flex flex-col">
        <DialogHeader className="border-border border-b-[0.5px] px-5 py-4">
          <DialogTitle className="text-foreground text-sm font-medium">
            创建触发器
          </DialogTitle>
        </DialogHeader>
        <Form {...createForm}>
          <form onSubmit={handleCreateTrigger} className="contents">
            <DialogBody className="p-0">
              <div className="border-border flex flex-col gap-6 border-b-[0.5px] p-5">
                <FormInput
                  label="唯一 KEY"
                  name="key"
                  control={createForm.control}
                  placeholder="请输入"
                />
                <FormInput
                  label="触发器名称"
                  name="name"
                  control={createForm.control}
                  placeholder="请输入"
                />
                <FormInput
                  label="触发器描述"
                  name="description"
                  control={createForm.control}
                  placeholder="请输入"
                />
                <FormCombobox
                  label="触发器类型"
                  control={createForm.control}
                  allowClear
                  name="type"
                  options={triggerOptions}
                  placeholder="请输入"
                  placeholderClassName="text-sm"
                />
              </div>
            </DialogBody>

            <DialogFooter className="gap-3 px-5 py-3">
              <Button
                color="primary"
                disabled={isLoading}
                size="sm"
                type="submit"
                className="leading-4.5 w-17.5 gap-1.5 rounded-lg text-xs"
              >
                {isLoading ? (
                  <Loader2 size={16} className="size-4 animate-spin" />
                ) : (
                  <Check size={16} className="size-4" />
                )}
                确定
              </Button>
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="leading-4.5 w-17.5 gap-1.5 rounded-lg text-xs"
                >
                  <X size={16} className="size-4" />
                  取消
                </Button>
              </DialogClose>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
