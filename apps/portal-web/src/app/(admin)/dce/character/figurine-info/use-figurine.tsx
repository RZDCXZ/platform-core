"use client";
import { useState } from "react";

import { createHookedContext } from "@/hooks/create-hooked-context";

const useHook = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);

  return {
    showCreateModal,
    setShowCreateModal,
  };
};

const [useFigurine, FigurineProvider] = createHookedContext(useHook);
export { FigurineProvider, useFigurine };
