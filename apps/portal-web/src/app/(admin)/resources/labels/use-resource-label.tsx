"use client";

import { useEffect, useState } from "react";
import { z } from "zod";

import { useAuthContext } from "@/contexts/auth";
import type { ResourceLabel } from "@/features/resource-label/types";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { checkPermission, permissions } from "@/lib/route";

const searchResourceLabelSchema = z.object({
  name: z.string().optional(),
  key: z.string().optional(),
});

type SearchResourceLabelSchemaType = z.infer<typeof searchResourceLabelSchema>;

interface HookProp {
  pageSize: number;
  pageIndex: number;
  total: number;
  resourceLabels: ResourceLabel[];
  partnerId: string;
}

const useHook = ({
  pageIndex,
  pageSize,
  total,
  resourceLabels = [],
  partnerId,
}: HookProp) => {

  const [toBeDelete, setToBeDelete] = useState<ResourceLabel>();
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [canDelete, setCanDelete] = useState<boolean>(false);
  const [canEdit, setCanEdit] = useState<boolean>(false);

  const searchList = useSearchList<SearchResourceLabelSchemaType>({
    defaultValues: {
      name: "",
      key: "",
    },
    schema: searchResourceLabelSchema,
    pageSize,
    pageIndex,
  });

  const {
    state: { user },
  } = useAuthContext();

  useEffect(() => {
    const deletePermission = checkPermission({
      requiredPermissions: [permissions.resourceLabels.delete],
      userPermissions: user?.permissions || [],
    });
    setCanDelete(deletePermission);
    const editPermission = checkPermission({
      requiredPermissions: [permissions.resourceLabels.edit],
      userPermissions: user?.permissions || [],
    });
    setCanEdit(editPermission);
  }, [user?.permissions]);

  const showDeleteConfirm = (id?: ResourceLabel["id"]) => {
    if (id) {
      setToBeDelete(resourceLabels.find(({ id: pid }) => pid === id));
    } else {
      setToBeDelete(undefined);
    }
  };

  return {
    ...searchList,
    pageIndex,
    pageSize,
    total,
    resourceLabels,
    canDelete,
    toBeDelete,
    showDeleteConfirm,
    canEdit,
    showCreateModal,
    setShowCreateModal,
    setToBeDelete,
    partnerId
  };
};

const [useResourceLabel, ResourceLabelProvider] = createHookedContext(useHook);
export { ResourceLabelProvider, useResourceLabel };
