"use client";

import { Check, Loader2, X } from "lucide-react";
import {useState} from "react";

import { updateWarehouseById } from "@/app/(admin)/stock/wdt/warehouse/action";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

import { useWdtWarehouse } from "./use-warehouse";

export function DeleteWarehouseDialog() {
  const {
    showDeleteConfirmation,
    toBeDelete,
    warehouseList,
    id,
  } = useWdtWarehouse();
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const handleDelete = async () => {
    if (toBeDelete) {
      const transformedData = {
        syncConfigWdtWeiWaiXuLie: {
          warehouse: warehouseList.filter(
            ({ id: warehouseId }) => warehouseId !== toBeDelete.id,
          ),
        },
      };
      try {
        const response = await updateWarehouseById(id, transformedData);
        if (response.success) {
          toaster.success("仓库删除成功");
          showDeleteConfirmation();
        } else {
          toaster.error(response.message || "仓库删除失败");
        }
      } catch {
        toaster.error("删除失败，请重试");
      } finally {
        setIsLoading(false);
      }
    }
  };
  return (
    <AlertDialog open={!!toBeDelete}>
      <AlertDialogContent className="w-[460px] gap-0 px-5 py-0">
        <AlertDialogHeader className="gap-0">
          <AlertDialogTitle className="py-4 text-sm font-normal leading-5">
            确认删除
          </AlertDialogTitle>
          <AlertDialogDescription className="test-sm text-foreground py-5 leading-5">
            您即将删除仓库 <b>{toBeDelete?.name}</b>。您确定要继续吗？
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-3 py-3">
          <AlertDialogAction
            disabled={isLoading}
            onClick={handleDelete}
            className="w-[70px] cursor-pointer gap-1.5 rounded-lg text-xs leading-[18px]"
          >
            {isLoading ? (
              <Loader2 size={16} className="size-4 animate-spin" />
            ) : (
              <Check size={16} className="size-4" />
            )}
            确定
          </AlertDialogAction>
          <AlertDialogCancel
            className="w-[70px] cursor-pointer gap-1.5 rounded-lg text-xs leading-[18px]"
            onClick={() => {
              showDeleteConfirmation();
            }}
          >
            <X size={16} className="size-4" />
            取消
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
