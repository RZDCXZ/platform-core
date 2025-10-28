"use client";

import { copyToClipboard } from "@repo/ts-utils/copy";
import { set } from "lodash";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { type DigitalContentDraft } from "@/features/digital-content-draft";
import { digitalContentDraftStatusSearchUiList } from "@/features/digital-content-draft/dto";
import { type User } from "@/features/user";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";

import { updateDigitalContentDraftAction } from "./action";
import { searchDcaListSchema, type SearchDcaListSchemaType } from "./schema";

interface HookProps {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  digitalContentDrafts: DigitalContentDraft[];
  users?: User[];
  defaultStatus?: string[];
  assignTo?: string;
  showAssignTo?: boolean;
  tags?: string[];
}

const useHook = ({
  pageIndex,
  pageSize,
  sorting,
  total,
  digitalContentDrafts,
  users = [],
  defaultStatus = [],
  assignTo,
  showAssignTo = true,
  tags = [],
}: HookProps) => {
  const toaster = useToast();
  const searchParams = useSearchParams();
  const [selectedDraft, setSelectedDraft] =
    useState<DigitalContentDraft | null>(null);
  const [editingDraft, setEditingDraft] = useState<DigitalContentDraft | null>(
    null,
  );
  const [batchAssignDialogOpen, setBatchAssignDialogOpen] =
    useState<boolean>(false);

  const [toBeResetStatusDraft, setToBeResetStatusDraft] = useState<
    DigitalContentDraft | undefined
  >();

  const searchList = useSearchList<SearchDcaListSchemaType>({
    defaultValues: {
      title_like: "",
      type: [],
      status: defaultStatus,
      assignTo: assignTo,
      author: "",
      tags: "",
    },
    schema: searchDcaListSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  const tagOptions = useMemo(
    () => tags.map((item) => ({ label: item, value: item })),
    [tags],
  );

  const handleUpdate = async (
    draftId: string,
    columnId: string,
    value: unknown,
  ) => {
    try {
      let updatePayload: Record<string, unknown>;
      if (columnId === "_batch") {
        updatePayload = value as Record<string, unknown>;
      } else {
        updatePayload = {};
        set(updatePayload, columnId, value);
      }
      const res = await updateDigitalContentDraftAction(draftId, updatePayload);
      if (res.success) {
        toaster.success("数字内容评审列表更新成功");
      } else {
        toaster.error(res.message || "数字内容评审列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };

  // 如果有默认状态，检查 URL 中的状态参数并过滤无效值
  useEffect(() => {
    if (defaultStatus.length > 0) {
      const statusFromUrl = searchParams?.getAll("status") || [];
      const validStatusList = digitalContentDraftStatusSearchUiList.map(
        (item) => item.value,
      );

      if (statusFromUrl.length > 0) {
        // 过滤出有效的状态值（ALL 不在有效列表中，会被过滤掉）
        const validStatuses = statusFromUrl.filter((s) =>
          validStatusList.includes(s),
        );
        // 如果过滤后的状态值与原始不同，说明有无效值，需要更新表单
        if (validStatuses.length !== statusFromUrl.length) {
          searchList.filterForm.setValue("status", validStatuses);
        }
      } else {
        // 如果 URL 中没有 status 参数，使用默认值
        searchList.filterForm.setValue("status", defaultStatus);
      }
    }
  }, [searchParams, searchList.filterForm, defaultStatus]);

  const handleCopyLink = (audioTrackUrl?: string) => {
    if (audioTrackUrl) {
      copyToClipboard(audioTrackUrl);
      toaster.success("复制成功");
    } else {
      toaster.error("复制链接失败，无链接内容");
    }
  };

  const showResetStatusConfirm = (
    digitalContentDraft?: DigitalContentDraft,
  ) => {
    setToBeResetStatusDraft(digitalContentDraft);
  };
  return {
    ...searchList,
    total,
    digitalContentDrafts,
    users,
    defaultStatus,
    assignTo,
    showAssignTo,
    tagOptions,
    handleUpdate,
    selectedDraft,
    setSelectedDraft,
    editingDraft,
    setEditingDraft,
    batchAssignDialogOpen,
    setBatchAssignDialogOpen,
    showResetStatusConfirm,
    toBeResetStatusDraft,
    setToBeResetStatusDraft,
    handleCopyLink,
  };
};

const [useDca, DcaProvider] = createHookedContext(useHook);
export { DcaProvider, useDca };
