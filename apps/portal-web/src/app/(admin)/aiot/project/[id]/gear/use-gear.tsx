"use client";

import { useState } from "react";

import type { Gear } from "@/features/aiot/gear";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchGearSchema } from "./schema";

import type { SearchGearSchemaType } from "./schema";

interface HookProp {
  gears: Gear[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  projectId: string;
}

const useHook = ({
  gears,
  pageSize,
  pageIndex,
  sorting,
  total,
  projectId,
}: HookProp) => {
  const [debugGearId, setDebugGearId] = useState<string | null>(null);
  const [showDebugDialog, setShowDebugDialog] = useState(false);
  const [stateGearId, setStateGearId] = useState<string | null>(null);
  const [showStateDialog, setShowStateDialog] = useState(false);

  const searchList = useSearchList<SearchGearSchemaType>({
    defaultValues: {
      eid: "",
      sn: "",
      id: "",
    },
    schema: searchGearSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    gears,
    total,
    projectId,
    debugGearId,
    setDebugGearId,
    showDebugDialog,
    setShowDebugDialog,
    stateGearId,
    setStateGearId,
    showStateDialog,
    setShowStateDialog,
  };
};

const [useGear, GearProvider] = createHookedContext(useHook);
export { GearProvider, useGear };

