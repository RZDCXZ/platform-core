import { Check, Loader2, X } from "lucide-react";

import { FormInput } from "@/components/forms/input";
import { FormSelect } from "@/components/forms/select";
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

import { useCharacter } from "./use-character";

export function CreateCharacterModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    createForm,
    handleCreateCharacter,
    isLoading,
    typeOptions,
  } = useCharacter();

  return (
    <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
      <DialogContent className="bg-card gap-0 p-0">
        <DialogHeader className="border-b-[0.5px] border-[#2222220D] px-5 py-4">
          <DialogTitle className="text-sm font-medium">新建角色</DialogTitle>
        </DialogHeader>
        <Form {...createForm}>
          <form onSubmit={handleCreateCharacter}>
            <div className="flex flex-col gap-6 border-b-[0.5px] border-[#2222220D] p-5">
              <FormInput
                name="name"
                label="角色名"
                control={createForm.control}
                placeholder="请输入"
              />
              <FormSelect
                label="角色类型"
                control={createForm.control}
                id="type"
                name="type"
                instanceId="type"
                options={typeOptions}
                placeholder="请选择"
                className="text-sm"
                isSearchable={false}
              />
            </div>
            <DialogFooter className="gap-3 px-5 py-3">
              <Button
                color="primary"
                disabled={isLoading}
                size="sm"
                type="submit"
                className="w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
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
                  className="w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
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
