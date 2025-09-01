"use client";

import { Plus } from "lucide-react";
import { useEffect, useState } from "react";

import { ControlledDataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Label } from "@/features/label";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { listLabelsAction } from "./action";
import { useLabelColumns } from "./label-columns";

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

  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });

  const { columns } = useLabelColumns();

  useEffect(() => {
    if (open && labels.length === 0) {
      const fetchLabels = async () => {
        setLoading(true);
        try {
          const result = await listLabelsAction({});
          if (result.success && result.data) {
            setLabels(result.data);
          }
        } catch (error) {
          console.error("获取labels失败:", error);
        } finally {
          setLoading(false);
        }
      };

      fetchLabels();
    }
  }, [open, labels.length]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card max-w-none! h-[440px] w-[650px] gap-0 overflow-visible p-0 [&_.relative>.absolute.z-10]:!z-[60]">
        <DialogHeader className="flex-row items-center justify-between space-y-0 border-b-[0.5px] border-[#2222220D] px-5 py-4">
          <DialogTitle className="text-foreground/80 text-sm font-medium">
            Label管理(共{labels.length}条)
          </DialogTitle>
        </DialogHeader>

        <div className="flex justify-start">
          <PermissionGuard requiredPermissions={[permissions.dce.create]}>
            <Button
              variant="outline"
              size="sm"
              className="m-4 text-xs font-normal"
              onClick={() => {}}
            >
              <Plus />
              新增label
            </Button>
          </PermissionGuard>
        </div>
        <div className="flex-1 overflow-x-auto overflow-y-hidden">
          <ControlledDataTable
            data={labels}
            columns={columns}
            showPagination={false}
            tableScroll={true}
            context={{ disableEdit: !canEdit }}
            loading={loading}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
