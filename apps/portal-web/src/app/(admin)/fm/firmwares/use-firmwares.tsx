"use client";

import { useState } from "react";

import { Firmware } from "@/features/firmware";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchFirmwareSchema, SearchFirmwareSchemaType } from "./schema";

interface HookProps {
  firmwares: Firmware[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  firmwares,
  total,
  pageIndex,
  pageSize,
  sorting,
}: HookProps) => {
  const [currentFirmware, setCurrentFirmware] = useState<Firmware | undefined>(
    undefined,
  );
  const [openDrawer, setOpenDrawer] = useState(false);

  const searchList = useSearchList<SearchFirmwareSchemaType>({
    defaultValues: {
      depot: "",
      version: "",
    },
    schema: searchFirmwareSchema,
    pageIndex,
    pageSize,
    sorting,
  });

  return {
    ...searchList,
    total,
    pageIndex,
    pageSize,
    sorting,
    firmwares,
    currentFirmware,
    setCurrentFirmware,
    openDrawer,
    setOpenDrawer,
  };
};

const [useFirmwares, FirmwaresProvider] = createHookedContext(useHook);
export { FirmwaresProvider, useFirmwares };
