"use client";

import { useEffect, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Label } from "@/features/label";

import { listLabelsAction } from "./action";
import { LabelTable } from "./label-table";
import { LabelProvider } from "./use-label";

interface LabelManageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LabelManageDialog({
  open,
  onOpenChange,
}: LabelManageDialogProps) {
  const [labels, setLabels] = useState<Label[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLabels = async () => {
    setLoading(true);
    try {
      const result = await listLabelsAction({ sort: "-createAt" });
      if (result.success && result.data) {
        setLabels(result.data);
      }
    } catch (error) {
      console.error("获取labels失败:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchLabels();
  };

  useEffect(() => {
    if (open && labels.length === 0) {
      fetchLabels();
    }
  }, [open, labels.length]);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="bg-card max-w-none! h-[440px] w-[650px] gap-0 overflow-visible p-0 [&_.relative>.absolute.z-10]:!z-[60]">
          <DialogHeader className="flex-row items-center justify-between space-y-0 border-b-[0.5px] border-[#2222220D] px-5 py-4">
            <DialogTitle className="text-foreground/80 text-sm font-medium">
              Label管理(共{labels.length}条)
            </DialogTitle>
          </DialogHeader>

          <LabelProvider labels={labels}>
            <LabelTable
              labels={labels}
              loading={loading}
              onRefresh={handleRefresh}
            />
          </LabelProvider>
        </DialogContent>
      </Dialog>
    </>
  );
}
