"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import type { SortingState, UpdateFieldDto } from "@/components/data-table";
import { useAuthContext } from "@/contexts/auth";
import { useTopbarContext } from "@/contexts/topbar";
import {
  type ListDigitalContentDraftQuery,
  type DigitalContentDraft,
} from "@/features/digital-content-draft";
import {
  DigitalContentDraftDefaultStatus,
  digitalContentDraftStatusSearchUiList,
  digitalContentDraftStatusUiList,
  digitalContentDraftTypeUiList,
} from "@/features/digital-content-draft/dto";
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { checkPermission, permissions, routes } from "@/lib/route";

import {
  assignDraftsToDigitalContentBatchAction,
  updateDigitalContentDraftAction,
} from "./action";
import { assignmentFormSchema, searchPendingReviewListSchema } from "./schema";

import type {
  AssignmentFormData,
  SearchPendingReviewListSchemaType,
} from "./schema";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  assignTo: string;
  digitalContentDrafts: DigitalContentDraft[];
}

const useHook = ({
  pageIndex,
  pageSize,
  sorting,
  total,
  assignTo,
  digitalContentDrafts,
}: HookProp) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [canEdit, setCanEdit] = useState<boolean>(false);
  const [detailDrawerOpen, setDetailDrawerOpen] = useState<boolean>(false);
  const [draftIds, setDraftIds] = useState<string[]>([]);
  const [currentDraftIndex, setCurrentDraftIndex] = useState<number>(-1);

  const { setBreadcrumbs } = useTopbarContext();
  const [annotationModalOpen, setAnnotationModalOpen] =
    useState<boolean>(false);
  const [currentEditingDraft, setCurrentEditingDraft] =
    useState<DigitalContentDraft | null>(null);
  const [batchAssignDialogOpen, setBatchAssignDialogOpen] =
    useState<boolean>(false);
  // Set breadcrumbs
  useEffect(() => {
    setBreadcrumbs([
      {
        label: "数字内容评审",
        path: routes.apps.dca.index.path,
      },
      {
        label: "待我评审",
        active: true,
      },
    ]);
  }, [setBreadcrumbs]);

  const DEFAULT_STATUS = [
    DigitalContentDraftDefaultStatus.PENDING,
    DigitalContentDraftDefaultStatus.ASSIGNED,
  ];
  const statusFromUrl = searchParams.getAll("status");
  const statusDefault = statusFromUrl.length ? statusFromUrl : DEFAULT_STATUS;
  // 类型选项
  const typeOptions = useMemo(
    () =>
      digitalContentDraftTypeUiList.map((item) => ({
        label: item.text,
        value: item.value,
      })),
    [],
  );

  // 状态选项
  const statusOptions = useMemo(
    () =>
      digitalContentDraftStatusUiList.map((item) => ({
        label: item.text,
        value: item.value,
      })),
    [],
  );

  // 筛选用状态选项
  const statusSearchOptions = useMemo(
    () =>
      digitalContentDraftStatusSearchUiList.map((item) => ({
        label: item.text,
        value: item.value,
      })),
    [],
  );

  const filterForm = useForm<SearchPendingReviewListSchemaType>({
    resolver: zodResolver(searchPendingReviewListSchema),
    defaultValues: {
      title_like: "",
      type: [],
      status: statusDefault,
      author: "",
    },
  });

  const { handleSubmit, reset, setValue, getValues } = filterForm;

  useEffect(() => {
    parseAndSetFormValues<SearchPendingReviewListSchemaType>(
      searchParams,
      setValue,
      getValues,
    );
  }, [searchParams, setValue, getValues]);
  const {
    state: { user },
  } = useAuthContext();

  useEffect(() => {
    const editPermission = checkPermission({
      requiredPermissions: [permissions.dca.edit],
      userPermissions: user?.permissions || [],
    });
    setCanEdit(editPermission);
  }, [user?.permissions]);

  const handleSearch = handleSubmit((data) => {
    const queryString = generateQueryString({
      ...data,
      pageIndex: 0,
      pageSize,
      sort: sorting,
      assignTo,
    });
    router.push(`?${queryString}`);
  });

  const handlePageChange = (index: number, size: number) => {
    const queryString = generateQueryString({
      ...getValues(),
      pageIndex: index,
      pageSize: size,
      sort: sorting,
    });
    router.push(`?${queryString}`);
  };

  const handleSortChange = (sortingState: SortingState) => {
    const queryString = generateQueryString({
      ...getValues(),
      pageIndex: 0,
      pageSize,
      sort: sortingStateToString(sortingState),
    });
    router.push(`?${queryString}`);
  };

  const handleReset = () => {
    reset({
      title_like: "",
      type: [],
      status: DEFAULT_STATUS,
      author: "",
      assignTo,
    });
    const queryString = generateQueryString({
      pageIndex: 0,
      pageSize,
      sort: sorting,
    });
    router.push(`?${queryString}`);
  };

  const handleUpdateDigitalContentDraft = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    setIsLoading(true);
    const digitalContentDraft = digitalContentDrafts[rowIndex];
    try {
      await updateDigitalContentDraftAction(digitalContentDraft.id, {
        [columnId]: value,
      });
      toaster.success("数字内容已成功更新");
    } catch (error) {
      toaster.error("更新数字内容失败");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDetailDrawer = (digitalContentDraft: DigitalContentDraft) => {
    const ids = digitalContentDrafts.map((item) => item.id);
    const currentIndex = ids.indexOf(digitalContentDraft.id);
    setDraftIds(ids);
    setCurrentDraftIndex(currentIndex);

    setDetailDrawerOpen(true);
  };

  const handleCloseDetailDrawer = () => {
    setDetailDrawerOpen(false);
    setDraftIds([]);
    setCurrentDraftIndex(-1);
  };
  const editForm = useForm<{ annotation: string }>({
    defaultValues: {
      annotation: "",
    },
  });
  const { handleSubmit: handleSubmitEdit, reset: resetEdit } = editForm;

  // 打开备注编辑弹窗时，设置当前草稿并回显 annotation
  const openAnnotationModal = (draft: DigitalContentDraft) => {
    setCurrentEditingDraft(draft);
    resetEdit({ annotation: draft.annotation || "" });
    setAnnotationModalOpen(true);
  };

  // 修改备注提交
  const handleEditAnnotation = handleSubmitEdit(async (data) => {
    if (!currentEditingDraft) return;
    setIsLoading(true);
    try {
      await updateDigitalContentDraftAction(currentEditingDraft.id, {
        annotation: data.annotation,
      });
      toaster.success("备注已成功更新");
      setAnnotationModalOpen(false);
      setCurrentEditingDraft(null);
    } catch (error) {
      toaster.error("更新备注失败");
    } finally {
      setIsLoading(false);
    }
  });
  const batchAssignForm = useForm<AssignmentFormData>({
    resolver: zodResolver(assignmentFormSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
      count: undefined,
    },
  });
  const {
    handleSubmit: handleSubmitBatchAssign,
    reset: resetBatchAssignForm,
    setError,
  } = batchAssignForm;
  // 批量分配
  const handleBatchAssign = handleSubmitBatchAssign(async (data) => {
    const filterValues = Object.fromEntries(
      Object.entries(filterForm.getValues()).filter(
        ([, value]) =>
          !(typeof value === "string" && value.trim() === "") &&
          !(Array.isArray(value) && value.length === 0),
      ),
    );
    const query: ListDigitalContentDraftQuery = {
      ...filterValues,
      assignTo,
    };
    setIsLoading(true);
    try {
      const { success, message, errors } =
        await assignDraftsToDigitalContentBatchAction({
          email: data.email,
          count: data.count,
          query,
        });
      if (success) {
        toaster.success("批量分配成功");
        setBatchAssignDialogOpen(false);
        resetBatchAssignForm();
        router.refresh();
      } else if (errors?.email) {
        setError("email", { message: errors.email });
      } else if (errors?.count) {
        setError("count", { message: errors.count });
      } else {
        throw new Error(message ?? "分配失败");
      }
    } catch (error) {
      toaster.error("批量分配失败");
    } finally {
      setIsLoading(false);
    }
  });
  return {
    digitalContentDrafts,
    handlePageChange,
    handleSortChange,
    handleSearch,
    handleReset,
    handleUpdateDigitalContentDraft,
    pageIndex,
    pageSize,
    sorting,
    total,
    isLoading,
    setIsLoading,
    filterForm,
    typeOptions,
    statusOptions,
    statusSearchOptions,
    canEdit,
    detailDrawerOpen,
    handleOpenDetailDrawer,
    handleCloseDetailDrawer,
    draftIds,
    currentDraftIndex,
    setCurrentDraftIndex,
    editForm,
    currentEditingDraft,
    setCurrentEditingDraft,
    openAnnotationModal,
    handleEditAnnotation,
    annotationModalOpen,
    setAnnotationModalOpen,
    batchAssignForm,
    batchAssignDialogOpen,
    setBatchAssignDialogOpen,
    handleBatchAssign,
  };
};

export const [usePendingReview, PendingReviewProvider] =
  createHookedContext(useHook);
