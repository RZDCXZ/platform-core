import { FormLabel } from "@repo/ui/form";
import { FormInput } from "@repo/ui/forms";
import { Loader2 } from "lucide-react";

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

import { useProduct } from "./use-product";

export function CreateProductModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    createControl,
    handleCreateProduct,
    isLoading,
  } = useProduct();
  return (
    <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
      <DialogContent>
        <form onSubmit={handleCreateProduct}>
          <DialogHeader>
            <DialogTitle>创建产品</DialogTitle>
            <FormLayout>
              <FormContainer className="gap-8">
                <FormItem>
                  <FormLabel htmlFor="name" title="产品名称" />
                  <FormInput
                    className="w-full !border-0 focus:!outline-0"
                    control={createControl}
                    id="name"
                    name="name"
                    placeholder="产品名称"
                    size="sm"
                  />
                </FormItem>
                <FormItem>
                  <FormLabel htmlFor="sku" title="SKU" />
                  <FormInput
                    className="w-full !border-0 focus:!outline-0"
                    control={createControl}
                    id="sku"
                    name="sku"
                    placeholder="SKU"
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
