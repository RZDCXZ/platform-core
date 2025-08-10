"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { type UpdateFieldDto } from "@/components/data-table";
import { useAuthContext } from "@/contexts/auth";
import type { ResourceLabel } from "@/features/resource-label/types";
import { generateQueryString, parseAndSetFormValues } from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { checkPermission, permissions } from "@/lib/route";

import {
  updateResourceLabelById,
  deleteResourceLabelAction,
  createResourceLabelAction,
} from "./action";
import {
  createResourceLabelSchema,
  CreateResourceLabelSchemaType,
} from "./schema";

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
  const router = useRouter();
  const searchParams = useSearchParams();
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [toBeDelete, setToBeDelete] = useState<ResourceLabel>();
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [canDelete, setCanDelete] = useState<boolean>(false);
  const [canEdit, setCanEdit] = useState<boolean>(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  useState<CreateResourceLabelSchemaType | null>(null);
  const filterForm = useForm<SearchResourceLabelSchemaType>({
    resolver: zodResolver(searchResourceLabelSchema),
    defaultValues: {
      name: "",
      key: "",
    },
  });

  const { handleSubmit, reset, getValues, setValue } = filterForm;

  useEffect(() => {
    parseAndSetFormValues<SearchResourceLabelSchemaType>(
      searchParams,
      setValue,
      getValues,
    );
  }, [searchParams, setValue, getValues]);

  const handleSearch = handleSubmit((data) => {
    const queryString = generateQueryString({
      ...data,
      pageIndex: 0,
      pageSize,
    });
    router.push(`?${queryString}`);
  });

  const handlePageChange = (index: number, size: number) => {
    const queryString = generateQueryString({
      ...getValues(),
      pageIndex: index,
      pageSize: size,
    });
    router.push(`?${queryString}`);
  };

  const handleUpdateResourceLabel = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    setIsLoading(true);
    const resourceLabel = resourceLabels[rowIndex];

    // 清除当前字段的错误
    setFieldErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[`${rowIndex}-${columnId}`];
      return newErrors;
    });

    try {
      const response = await updateResourceLabelById(resourceLabel.id, {
        [columnId]: value,
      });
      if (!response.success) {
        if (response.errors) {
          // 设置字段特定的错误
          const fieldKey = `${rowIndex}-${columnId}`;
          const fieldError = response.errors[columnId];
          if (fieldError) {
            setFieldErrors((prev) => ({
              ...prev,
              [fieldKey]: fieldError,
            }));
          } else {
            toaster.error(response.message || "资源标签更新失败");
          }
        } else {
          toaster.error(response.message || "资源标签更新失败");
        }
      }
    } catch (error) {
      toaster.error("更新失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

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

  const handleDelete = async () => {
    if (toBeDelete) {
      setIsLoading(true);
      try {
        const response = await deleteResourceLabelAction(toBeDelete.id);
        if (response.success) {
          toaster.success("资源标签删除成功");
          setToBeDelete(undefined);
        } else {
          toaster.error(response.message || "资源标签删除失败");
        }
      } catch {
        toaster.error("删除失败，请重试");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const createForm = useForm<CreateResourceLabelSchemaType>({
    resolver: zodResolver(createResourceLabelSchema),
    defaultValues: {
      name: "",
      key: "",
      description: "",
      color: "#2CADE4",
      partnerId: partnerId || "",
    },
  });

  const {
    handleSubmit: handleSubmitCreate,
    setError: setErrorCreate,
    reset: resetCreate,
  } = createForm;

  const handleCreateLabel = handleSubmitCreate(async (data) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        ...(data.color ? {} : { color: undefined }),
        ...(data.key ? {} : { key: undefined }),
      };
      const response = await createResourceLabelAction(submitData);
      if (response.success && response.data) {
        toaster.success("标签创建成功");
        resetCreate();
        reset();
        setShowCreateModal(false);
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setErrorCreate(key as keyof CreateResourceLabelSchemaType, {
            message: value,
          });
        });
      } else {
        toaster.error(response.message || "标签创建失败");
      }
    } catch {
      toaster.error("标签创建失败");
    } finally {
      setIsLoading(false);
    }
  });

  return {
    pageIndex,
    pageSize,
    total,
    filterForm,
    handleSearch,
    reset,
    resourceLabels,
    handlePageChange,
    handleUpdateResourceLabel,
    isLoading,
    canDelete,
    toBeDelete,
    showDeleteConfirm,
    handleDelete,
    canEdit,
    fieldErrors,
    showCreateModal,
    setShowCreateModal,
    handleCreateLabel,
    createForm,
  };
};

const [useResourceLabel, ResourceLabelProvider] = createHookedContext(useHook);
export { ResourceLabelProvider, useResourceLabel };
