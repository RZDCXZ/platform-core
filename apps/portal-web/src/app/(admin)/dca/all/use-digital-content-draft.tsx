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
  digitalContentDraftStatusSearchUiList,
  digitalContentDraftStatusUiList,
  digitalContentDraftTypeUiList,
} from "@/features/digital-content-draft/dto";
import { type User } from "@/features/user";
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
import { assignmentFormSchema, searchDcaListSchema } from "./schema";

import type { AssignmentFormData, SearchDcaListSchemaType } from "./schema";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  digitalContentDrafts: DigitalContentDraft[];
  users: User[];
}

const useHook = ({
  pageIndex,
  pageSize,
  sorting,
  total,
  digitalContentDrafts,
  users,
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
  const {
    state: { user },
  } = useAuthContext();
  const [annotationModalOpen, setAnnotationModalOpen] =
    useState<boolean>(false);
  const [currentEditingDraft, setCurrentEditingDraft] =
    useState<DigitalContentDraft | null>(null);
  const [batchAssignDialogOpen, setBatchAssignDialogOpen] =
    useState<boolean>(false);
  // 设置面包屑
  useEffect(() => {
    setBreadcrumbs([
      {
        label: "数字内容评审",
        path: routes.apps.dca.index.path,
      },
      {
        label: "全部评审",
        active: true,
      },
    ]);
  }, [setBreadcrumbs]);

  useEffect(() => {
    const editPermission = checkPermission({
      requiredPermissions: [permissions.dca.edit],
      userPermissions: user?.permissions || [],
    });
    setCanEdit(editPermission);
  }, [user?.permissions]);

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

  // 评审人选项
  const userOptions = useMemo(
    () =>
      users.map((item) => ({
        label: item.email || item.nickname || item.id,
        value: item.id,
      })),
    [users],
  );

  const filterForm = useForm<SearchDcaListSchemaType>({
    resolver: zodResolver(searchDcaListSchema),
    defaultValues: {
      title_like: "",
      type: [],
      status: [],
      assignTo: "",
      author: "",
    },
  });

  const { handleSubmit, reset, setValue, getValues } = filterForm;

  useEffect(() => {
    parseAndSetFormValues<SearchDcaListSchemaType>(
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
    reset();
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
    userOptions,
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

export const [useDigitalContentDraft, DigitalContentDraftProvider] =
  createHookedContext(useHook);
