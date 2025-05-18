import { FormLabel } from "@repo/ui/form";
import { FormInput, FormSelect } from "@repo/ui/forms";
import { Loader2 } from "@repo/ui/icons";

import { useTrigger } from "@/app/(admin)/dce/character/trigger-info/use-trigger";
import { FormContainer, FormItem, FormLayout } from "@/components/edit-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function CreateTriggerModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    createControl,
    handleCreateTrigger,
    triggerOptions,
    isLoading,
  } = useTrigger();
  return (
    <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
      <DialogContent>
        <form onSubmit={handleCreateTrigger}>
          <DialogHeader>
            <DialogTitle>创建触发器</DialogTitle>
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
      </DialogContent>
    </Dialog>
  );
}
