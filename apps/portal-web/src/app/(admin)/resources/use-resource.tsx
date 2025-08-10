"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { copyToClipboard } from "@repo/ts-utils/helpers";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import type { SortingState } from "@/components/data-table";
import { type Resource } from "@/features/resource/types";
import type { ResourceLabel } from "@/features/resource-label";
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";

import {
  createResourceWithBaseInfo,
  createResourceWithLabelMerge,
  deleteResourceById,
  updqateResourceById,
} from "./action";
import {
  createResourceSchema,
  searchResourceSchema,
  editResourceSchema,
} from "./schema";

import type {
  CreateResourceSchemaType,
  SearchResourceSchemaType,
  EditResourceSchemaType,
} from "./schema";

interface HookProp {
  resource: Resource[];
  labels: ResourceLabel[];
  partnerId: string;
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  initialLabelId?: string;
}

const useHook = ({
  resource,
  labels,
  pageSize,
  pageIndex,
  sorting,
  total,
  partnerId,
  initialLabelId
}: HookProp) => {
  const toaster = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [resourceToBeDelete, setResourceToBeDelete] = useState<Resource>();
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showDuplicateConfirm, setShowDuplicateConfirm] = useState(false);
  const [pendingData, setPendingData] =
    useState<CreateResourceSchemaType | null>(null);
  const [resourceDetail, setResourceDetail] = useState<Resource | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [resourceToEdit, setResourceToEdit] = useState<Resource | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editPendingData, setEditPendingData] =
    useState<EditResourceSchemaType | null>(null);
  const [showEditDuplicateConfirm, setShowEditDuplicateConfirm] =
    useState(false);
  const [isEditLoading, setIsEditLoading] = useState<boolean>(false);

  // 资源检索
  const resourceLabelOptions = useMemo(
    () =>
      labels
        .filter((item) => item.id)
        .map((label) => ({
          label: label.name,
          value: label.id,
          color: label.color,
        })),
    [labels],
  );

  const filterForm = useForm<SearchResourceSchemaType>({
    resolver: zodResolver(searchResourceSchema),
    defaultValues: {
      name: "",
      labelIds: [],
      contentTypeStart: "",
      contentTypeNotStart: "",
    },
  });

  const { handleSubmit, reset, getValues, setValue } = filterForm;

  useEffect(() => {
    parseAndSetFormValues<SearchResourceSchemaType>(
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
      sort: sorting,
      view: searchParams.get("view"),
    });
    router.push(`?${queryString}`);
  });
  const handlePageChange = (index: number, size: number) => {
    const queryString = generateQueryString({
      ...getValues(),
      pageIndex: index,
      pageSize: size,
      sort: sorting,
      view: searchParams.get("view"),
    });
    router.push(`?${queryString}`);
  };

  const handleSortChange = (sortingState: SortingState) => {
    const queryString = generateQueryString({
      ...getValues(),
      pageIndex: 0,
      pageSize,
      sort: sortingStateToString(sortingState),
      view: searchParams.get("view"),
    });
    router.push(`?${queryString}`);
  };
  // 资源删除
  const showDeleteResourceConfirmation = (id?: Resource["id"]) => {
    if (id) {
      setResourceToBeDelete(resource.find(({ id: cId }) => cId === id));
    } else {
      setResourceToBeDelete(undefined);
    }
  };
  const handleDeleteResource = async () => {
    if (resourceToBeDelete) {
      const response = await deleteResourceById(resourceToBeDelete.id);
      if (response.success) {
        showDeleteResourceConfirmation();
        toaster.success("资源删除成功");
      }
    }
  };
  const createForm = useForm<CreateResourceSchemaType>({
    resolver: zodResolver(createResourceSchema),
    defaultValues: {
      name: "",
      url: "",
      partnerId: partnerId || "",
      labelIds: initialLabelId ? [initialLabelId] : [],
    },
  });

  // 编辑表单
  const editForm = useForm<EditResourceSchemaType>({
    resolver: zodResolver(editResourceSchema),
    defaultValues: {
      name: "",
      url: "",
      labelIds: [],
      key: "",
      contentType: "",
      partnerId: partnerId || "",
    },
  });

  const {
    handleSubmit: handleSubmitCreate,
    setError: setErrorCreate,
    reset: resetCreate,
    setValue: setValueCreate,
  } = createForm;

  const {
    handleSubmit: handleSubmitEdit,
    setError: setErrorEdit,
    reset: resetEdit,
    setValue: setValueEdit,
  } = editForm;

  const handleCreateResource = handleSubmitCreate(async (data) => {
    setIsLoading(true);

    // 判断是否使用智能创建（有初始标签时）
    if (initialLabelId) {
      // 使用智能创建，会自动处理已存在资源的标签合并
      const response = await createResourceWithLabelMerge(data);

      if (response.success) {
        toaster.success("资源创建成功");
        resetCreate();
        reset();
        setShowCreateModal(false);
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setErrorCreate(key as keyof CreateResourceSchemaType, {
            message: value,
          });
        });
      } else {
        toaster.error(response.message || "资源创建失败");
      }
    } else {
      // 使用原有的创建逻辑（包含覆盖确认）
      const response = await createResourceWithBaseInfo(data);

      if (response.success) {
        toaster.success("资源创建成功");
        resetCreate();
        reset();
        setShowCreateModal(false);
      } else if (response.errorCode === "DUPLICATE_PARTNER_KEY") {
        // 出现重复key错误时，显示确认对话框
        setPendingData(data);
        setShowDuplicateConfirm(true);
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setErrorCreate(key as keyof CreateResourceSchemaType, {
            message: value,
          });
        });
      } else {
        toaster.error(response.message || "资源创建失败");
      }
    }

    setIsLoading(false);
  });
  const handleOverwrite = async () => {
    if (!pendingData) return;
    setIsLoading(true);
    setShowDuplicateConfirm(false);
    const response = await createResourceWithBaseInfo({
      ...pendingData,
      overwrite: true,
    });
    if (response.success) {
      toaster.success("资源覆盖成功");
      resetCreate();
      reset();
      setShowCreateModal(false);
    } else {
      toaster.error(response.message || "资源覆盖失败");
    }
    setIsLoading(false);
    setPendingData(null);
  };
  const handleCancelOverwrite = () => {
    setShowDuplicateConfirm(false);
    setShowCreateModal(false);
    resetCreate();
    reset();
    setPendingData(null);
  };
  // 资源详情
  const showResourceDetail = (resource: Resource) => {
    setResourceDetail(resource);
    setShowDetailDialog(true);
  };
  const hideResourceDetail = () => {
    setResourceDetail(null);
    setShowDetailDialog(false);
  };

  // 资源编辑
  const showResourceEdit = (resource: Resource) => {
    setResourceToEdit(resource);
    setShowEditDialog(true);
    // 设置表单默认值
    resetEdit({
      name: resource.name,
      url: resource.url,
      labelIds: (resource.labels || []).map((label) => label.id),
      key: resource.key,
      contentType: resource.contentType || "",
      partnerId: partnerId,
    });
  };

  const hideResourceEdit = () => {
    setResourceToEdit(null);
    setShowEditDialog(false);
    resetEdit();
    setEditPendingData(null);
    setShowEditDuplicateConfirm(false);
  };

  // 设置编辑表单错误
  const setEditErrors = (errors: Record<string, string>) => {
    Object.entries(errors).forEach(([key, value]) => {
      setErrorEdit(key as keyof EditResourceSchemaType, { message: value });
    });
  };

  // 编辑资源提交
  const handleEditResource = handleSubmitEdit(async (data) => {
    if (!resourceToEdit) return;
    setIsEditLoading(true);
    const response = await updqateResourceById(resourceToEdit.id, data);
    if (response.success) {
      toaster.success("资源已更新");
      hideResourceEdit();
    } else if (response.errorCode === "DUPLICATE_PARTNER_KEY") {
      setEditPendingData(data);
      setShowEditDuplicateConfirm(true);
    } else if (response.errors) {
      setEditErrors(response.errors);
    } else {
      toaster.error(response.message || "资源更新失败");
    }
    setIsEditLoading(false);
  });

  // 编辑覆盖处理
  const handleEditOverwrite = async () => {
    if (!editPendingData || !resourceToEdit) return;

    setIsEditLoading(true);
    setShowEditDuplicateConfirm(false);

    const response = await updqateResourceById(resourceToEdit.id, {
      ...editPendingData,
      overwrite: true,
    });
    if (response.success) {
      toaster.success("资源覆盖成功");
      hideResourceEdit();
    } else {
      toaster.error(response.message || "资源覆盖失败");
    }

    setIsEditLoading(false);
    setEditPendingData(null);
  };

  const handleEditCancelOverwrite = () => {
    setShowEditDuplicateConfirm(false);
    setEditPendingData(null);
  };

  // 复制资源链接
  const handleCopyResourceLink = (link: string) => {
    if (link) {
      copyToClipboard(link);
      toaster.success("链接已复制到剪贴板");
    } else {
      toaster.error("资源链接不存在");
    }
  };

  return {
    reset,
    handleSearch,
    handlePageChange,
    handleSortChange,
    total,
    pageIndex,
    pageSize,
    sorting,
    resourceLabelOptions,
    resource,
    filterForm,
    resourceToBeDelete,
    showDeleteResourceConfirmation,
    handleDeleteResource,
    showCreateModal,
    setShowCreateModal,
    isLoading,
    handleOverwrite,
    pendingData,
    showDuplicateConfirm,
    handleCancelOverwrite,
    handleCreateResource,
    createForm,
    setValueCreate,
    resourceDetail,
    showResourceDetail,
    hideResourceDetail,
    showDetailDialog,
    setShowDetailDialog,
    initialLabelId,
    handleCopyResourceLink,
    // 编辑相关
    resourceToEdit,
    showResourceEdit,
    hideResourceEdit,
    showEditDialog,
    editForm,
    handleEditResource,
    isEditLoading,
    setValueEdit,
    editPendingData,
    showEditDuplicateConfirm,
    handleEditOverwrite,
    handleEditCancelOverwrite,
  };
};

const [useResource, ResourceProvider] = createHookedContext(useHook);
export { useResource, ResourceProvider };
