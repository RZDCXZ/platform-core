"use client";

import { useFirmwares } from "@/app/(admin)/fm/firmwares/use-firmwares";
import { BaseSheet } from "@/components/sheet";

import { FirmwareExtraTable } from "./firmware-extra-table";

export function FirmwareExtraDrawer() {
  const { openDrawer, setOpenDrawer, currentFirmware } = useFirmwares();
  return (
    <BaseSheet
      open={openDrawer}
      onOpenChange={() => {
        setOpenDrawer(false);
      }}
      title={`${currentFirmware?.depot} 的数据扩展`}
      contentClassName="min-w-[740px] !gap-0 !pb-0 flex flex-col"
    >
      <div className="min-h-0 flex-1">
        <FirmwareExtraTable />
      </div>
    </BaseSheet>
  );
}
