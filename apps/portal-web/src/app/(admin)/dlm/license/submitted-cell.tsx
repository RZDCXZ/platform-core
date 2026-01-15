"use client";

import type { TableType } from "@/components/data-table";
import { Switch } from "@/components/ui/switch";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { updateLicenseImportRecordSubmitted } from "./action";

interface SubmittedCellProps {
  recordId: string;
  submitted: boolean;
  rowIndex: number;
  table: TableType;
  updateField: (props: { columnId: string; value: unknown }) => void;
}

export function SubmittedCell({
  recordId,
  submitted: submittedProp,
  rowIndex,
  table,
  updateField,
}: SubmittedCellProps) {
  const submitted = submittedProp ?? false;
  const toaster = useToast();

  const { hasPermission: canUpdate } = usePermission({
    requiredPermissions: [permissions.dlm.license.update],
  });

  const handleSwitchChange = async (checked: boolean) => {
    // 立即更新表格数据
    table.options.meta?.updateData(rowIndex, "submitted", checked);

    // 触发后端更新
    try {
      const response = await updateLicenseImportRecordSubmitted(
        recordId,
        checked,
      );

      if (response.success) {
        toaster.success(`已${checked ? "标记为提交" : "取消提交"}`);
        updateField({ columnId: "submitted", value: checked });
      } else {
        // 更新失败,回滚状态
        table.options.meta?.updateData(rowIndex, "submitted", !checked);
        toaster.error(response.message || "更新失败");
      }
    } catch (error) {
      // 发生错误,回滚状态
      table.options.meta?.updateData(rowIndex, "submitted", !checked);
      toaster.error("更新失败,请重试");
      console.error("Failed to update submitted status:", error);
    }
  };

  return (
    <div className="flex items-center justify-start">
      <Switch
        checked={submitted}
        onCheckedChange={handleSwitchChange}
        disabled={!canUpdate}
      />
    </div>
  );
}
