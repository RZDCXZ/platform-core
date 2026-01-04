"use client";

import { useState } from "react";

import type { Agent } from "@/features/aiot/agent";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchAgentSchema } from "./schema";

import type { SearchAgentSchemaType } from "./schema";

interface HookProp {
  agents: Agent[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  projectId: string;
}

const useHook = ({
  agents,
  pageSize,
  pageIndex,
  sorting,
  total,
  projectId,
}: HookProp) => {
  const [debugAgentId, setDebugAgentId] = useState<string | null>(null);
  const [showDebugDialog, setShowDebugDialog] = useState(false);

  const searchList = useSearchList<SearchAgentSchemaType>({
    defaultValues: {
      id: "",
      gearId: "",
    },
    schema: searchAgentSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    agents,
    total,
    projectId,
    debugAgentId,
    setDebugAgentId,
    showDebugDialog,
    setShowDebugDialog,
  };
};

const [useAgent, AgentProvider] = createHookedContext(useHook);
export { AgentProvider, useAgent };

