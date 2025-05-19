import { Loader2 } from "lucide-react";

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

import { useCharacter } from "./use-character";

export function CreateCharacterModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    createForm,
    handleCreateCharacter,
    isLoading,
  } = useCharacter();

  return (
    <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
      <DialogContent>
        <Form {...createForm}>
          <form onSubmit={handleCreateCharacter}>
            <DialogHeader>
              <DialogTitle>创建角色</DialogTitle>
              <FormInput
                name="name"
                control={createForm.control}
                placeholder="请输入角色名称"
              />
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
