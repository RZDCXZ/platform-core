"use client";

import { times } from "lodash";
import { useMemo } from "react";

import { useFirmwares } from "@/app/(admin)/fm/firmwares/use-firmwares";
import { ControlledDataTable } from "@/components/data-table";
import { Firmware } from "@/features/firmware";

import {
  FirmwareExtraInfo,
  useFirmwareExtraColumns,
} from "./firmware-extra-columns";

export function FirmwareExtraTable() {
  const { currentFirmware } = useFirmwares();
  const data = useMemo(() => {
    if (!currentFirmware) return [];
    const fieldList = times(10).map((_, idx) => `ext${idx + 1}`);
    const _data: FirmwareExtraInfo[] = [];
    for (const field of fieldList) {
      const urlName = `${field}Url` as keyof Firmware;
      const md5Name = `${field}Md5` as keyof Firmware;
      _data.push({
        field,
        name: `数据扩展${field.split("t")[1]}`,
        md5: currentFirmware[md5Name] as string,
        url: currentFirmware[urlName] as string,
      });
    }
    return _data;
  }, [currentFirmware]);
  const columns = useFirmwareExtraColumns();

  return (
    <div className="h-full overflow-auto px-4 pb-4">
      <ControlledDataTable
        className="bg-card border-border rounded-lg border-[0.5px]"
        columns={columns}
        data={data}
        tableScroll={false}
        showPagination={false}
      />
    </div>
  );
}
