"use client";

import { useMaterial } from "@/app/(admin)/bm/context";
import { createHookedContext } from "@/hooks/create-hooked-context";

const useHook = () => {
  const { currentMaterial } = useMaterial();

  const boms = currentMaterial?.bom || [];

  const handleUpdateBom = async () => {};

  return {
    boms,
    handleUpdateBom,
  };
};

const [useBom, BomProvider] = createHookedContext(useHook);
export { BomProvider, useBom };
