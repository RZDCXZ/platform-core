"use client";

import { useEffect } from "react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { SupplierTable } from "./supplier-table";
import { SupplierProvider, useSupplier } from "./use-supplier";

interface SupplierManageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SupplierContent = ({ open }: { open: boolean }) => {
  const { suppliers, refresh } = useSupplier();
  useEffect(() => {
    if (open) void refresh();
  }, [open, refresh]);

  return (
    <>
      <DialogHeader className="flex-row items-center justify-between space-y-0 border-b-[0.5px] border-[#2222220D] px-5 py-4">
        <DialogTitle className="text-foreground/80 text-sm font-medium">
          供应商管理(共{suppliers.length}条)
        </DialogTitle>
      </DialogHeader>
      <SupplierTable />
    </>
  );
};

export function SupplierManageDialog({
  open,
  onOpenChange,
}: SupplierManageDialogProps) {
  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          onInteractOutside={(e) => {
            e.preventDefault();
          }}
          className="bg-card max-w-none! h-[440px] w-[650px] gap-0 overflow-visible p-0 [&_.relative>.absolute.z-10]:!z-[60]"
        >
          <SupplierProvider>
            <SupplierContent open={open} />
          </SupplierProvider>
        </DialogContent>
      </Dialog>
    </>
  );
}
