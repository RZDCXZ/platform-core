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

import { useProduct } from "./use-product";

export function CreateProductModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    createForm,
    handleCreateProduct,
    isLoading,
  } = useProduct();
  return (
    <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
      <DialogContent>
        <Form {...createForm}>
          <form onSubmit={handleCreateProduct}>
            <DialogHeader>
              <DialogTitle>创建产品</DialogTitle>
              <FormInput
                label="产品名称"
                name="name"
                placeholder="产品名称"
                control={createForm.control}
              />
              <FormInput
                label="SKU"
                name="sku"
                placeholder="SKU"
                control={createForm.control}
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
