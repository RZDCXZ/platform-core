import { Check, Loader2, X } from "lucide-react";

import { useBom } from "@/app/(admin)/bm/components/use-bom";
import { useMaterial } from "@/app/(admin)/bm/context";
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

export function CreateBomModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    createForm,
    handleCreateBom,
    isLoading,
    currentMaterial,
  } = useBom();

  const { getFilteredBomOptions } = useMaterial();

  return (
    <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
      <DialogContent className="bg-card flex flex-col gap-0 p-0">
        <DialogHeader className="border-border border-b-[0.5px] px-5 py-4">
          <DialogTitle className="text-foreground text-sm font-medium">
            添加子物料
          </DialogTitle>
        </DialogHeader>
        <Form {...createForm}>
          <form onSubmit={handleCreateBom} className="contents">
            <DialogBody className="p-0">
              <div className="border-border flex flex-col gap-6 border-b-[0.5px] p-5">
                <FormCombobox
                  label="选择子物料"
                  name="materialId"
                  placeholder="请选择"
                  control={createForm.control}
                  options={getFilteredBomOptions(
                    currentMaterial?.id ?? "",
                    currentMaterial?.bom ?? [],
                  )}
                  searchAble
                />
                <FormInput
                  control={createForm.control}
                  classNames={{
                    wrapper: "border-[1px]",
                  }}
                  name="quantity"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="请输入"
                  label="数量"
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
