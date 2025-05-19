import { FormLabel } from "@repo/ui/form";
import { FormSelect } from "@repo/ui/forms";
import { Loader2 } from "lucide-react";

import { useTrigger } from "@/app/(admin)/dce/character/trigger-info/use-trigger";
import { FormItem } from "@/components/edit-form";
import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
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
      <DialogContent>
        <Form {...createForm}>
          <form onSubmit={handleCreateTrigger}>
            <DialogHeader>
              <DialogTitle>创建触发器</DialogTitle>
              <FormInput
                label="唯一 KEY"
                name="key"
                control={createForm.control}
                placeholder="请输入"
              />
              <FormInput
                label="触发器描述"
                name="description"
                control={createForm.control}
                placeholder="请输入"
              />
              <FormItem>
                <FormLabel htmlFor="type" title="触发器类型" />
                <FormSelect
                  className="w-full !border-0 focus:!outline-0"
                  control={createForm.control}
                  id="type"
                  name="type"
                  instanceId="type"
                  options={triggerOptions}
                  placeholder="请输入"
                  size="sm"
                />
              </FormItem>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary">
                  取消
                </Button>
              </DialogClose>
              <Button
                color="primary"
                disabled={isLoading}
                size="sm"
                type="submit"
              >
                {isLoading ? <Loader2 className="mr-2 animate-spin" /> : null}
                确定
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
