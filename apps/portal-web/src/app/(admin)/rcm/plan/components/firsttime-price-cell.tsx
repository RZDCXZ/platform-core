"use client";

import { editPlanSchema } from "@/app/(admin)/rcm/plan/schema";
import { EditableCellInput, TableType } from "@/components/data-table";
import { Switch } from "@/components/ui/switch";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

interface FirsttimePriceCellProps {
  enabled: boolean;
  value: string | undefined;
  discountPrice: string;
  rowIndex: number;
  table: TableType;
  updateField: (props: { columnId: string; value: unknown }) => void;
}

export function FirsttimePriceCell({
  enabled: enabledProp,
  value: valueProp,
  discountPrice,
  rowIndex,
  table,
  updateField,
}: FirsttimePriceCellProps) {
  const enabled = enabledProp ?? false;
  const { hasPermission: canDisable } = usePermission({
    requiredPermissions: [permissions.rcm.plan.disable],
  });

  const handleSwitchChange = (checked: boolean) => {
    table.options.meta?.updateData(rowIndex, "enableFirsttimePrice", checked);

    // 第一次开启时，如果值为空，设置为优惠价
    if (checked && !valueProp) {
      updateField({ columnId: "firsttimePrice", value: discountPrice });
    }
    updateField({ columnId: "enableFirsttimePrice", value: checked });
  };

  // 显示的值：开关打开时，有值显示 firsttimePrice，没有值显示 discountPrice
  const displayValue = enabled ? (valueProp ?? discountPrice) : "";

  return (
    <div className="flex items-center gap-2 pl-3">
      <Switch
        checked={enabled}
        onCheckedChange={handleSwitchChange}
        disabled={!canDisable}
      />
      {enabled && (
        <div className="flex-1 min-w-0">
          <EditableCellInput
            columnId="firsttimePrice"
            rowIndex={rowIndex}
            schema={editPlanSchema.shape.firsttimePrice}
            table={table}
            updateField={updateField}
            value={displayValue}
            maxWidth={120}
            editorProps={{
              classNames: {
                input: "field-sizing-content",

              },
            }}
          />
        </div>
      )}
    </div>
  );
}

