import { FormLabel } from "@repo/ui/form";
import { FormInput } from "@repo/ui/forms";
import { Loader2 } from "@repo/ui/icons";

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

import { useCharacter } from "./use-character";

export function CreateCharacterModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    createControl,
    handleCreateCharacter,
    isLoading,
  } = useCharacter();

  return (
    <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
      <DialogContent>
        <form onSubmit={handleCreateCharacter}>
          <DialogHeader>
            <DialogTitle>创建角色</DialogTitle>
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
