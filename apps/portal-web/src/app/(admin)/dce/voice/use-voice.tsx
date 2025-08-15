"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import type { SortingState, UpdateFieldDto } from "@/components/data-table";
import { useAuthContext } from "@/contexts/auth";
import type { TtsModel, Voice } from "@/features/voice";
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { checkPermission, permissions } from "@/lib/route";

import {
  createVoiceAction,
  deleteVoiceById,
  updateVoiceAction,
} from "./action";
import { createVoiceSchema, searchDceVoiceSchema } from "./schema";

import type { SearchDceVoiceSchemaType, VoiceCreateSchemaType } from "./schema";

interface HookProp {
  voices: Voice[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  ttsModels?: TtsModel[];
}

const useHook = ({
  voices,
  pageSize,
  pageIndex,
  sorting,
  total,
  ttsModels = [],
}: HookProp) => {
  const router = useRouter();
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toBeDelete, setToBeDelete] = useState<Voice>();
  const [canDelete, setCanDelete] = useState<boolean>(false);
  const [canEdit, setCanEdit] = useState<boolean>(false);
  const [canView, setCanView] = useState<boolean>(false);
  const [canShelf, setCanShelf] = useState<boolean>(false);
  const [showShelfDrawer, setShowShelfDrawer] = useState<boolean>(false);
  const [voice, setVoice] = useState<Voice | undefined>(undefined);
  const searchParams = useSearchParams();
  const ttsModelOptions = useMemo(
    () =>
      ttsModels.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [ttsModels],
  );

  const {
    state: { user },
  } = useAuthContext();

  useEffect(() => {
    const deletePermission = checkPermission({
      requiredPermissions: [permissions.dce.delete],
      userPermissions: user?.permissions || [],
    });
    setCanDelete(deletePermission);
    const editPermission = checkPermission({
      requiredPermissions: [permissions.dce.edit],
      userPermissions: user?.permissions || [],
    });
    setCanEdit(editPermission);
    const viewPermission = checkPermission({
      requiredPermissions: [permissions.dce.view],
      userPermissions: user?.permissions || [],
    });
    setCanView(viewPermission);
    const shelfPermission = checkPermission({
      requiredPermissions: [permissions.dce.shelf],
      userPermissions: user?.permissions || [],
    });
    setCanShelf(shelfPermission);
  }, [user?.permissions]);
  const filterForm = useForm<SearchDceVoiceSchemaType>({
    resolver: zodResolver(searchDceVoiceSchema),
    defaultValues: {
      name_like: "",
    },
  });

  const {
    handleSubmit: handleSubmitSearch,
    reset: resetSearch,
    setValue,
    getValues,
  } = filterForm;
  useEffect(() => {
    parseAndSetFormValues<SearchDceVoiceSchemaType>(
      searchParams,
      setValue,
      getValues,
    );
  }, [searchParams, setValue, getValues]);

  const handleSearch = handleSubmitSearch((data) => {
    const queryString = generateQueryString({
      ...data,
      pageIndex: 0,
      pageSize,
      sort: sorting,
      tab: searchParams.get("tab") || "base-info",
    });
    router.push(`?${queryString}`);
  });

  const handlePageChange = (index: number, size: number) => {
    const queryString = generateQueryString({
      pageIndex: index,
      pageSize: size,
      sort: sorting,
      tab: searchParams.get("tab") || "base-info",
    });
    router.push(`?${queryString}`);
  };

  const handleSortChange = (sortingState: SortingState) => {
    const queryString = generateQueryString({
      pageIndex: 0,
      pageSize,
      sort: sortingStateToString(sortingState),
      tab: searchParams.get("tab") || "base-info",
    });
    router.push(`?${queryString}`);
  };

  const handleUpdateVoice = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    setIsLoading(true);
    const voice = voices[rowIndex];
    try {
      const response = await updateVoiceAction(voice.id, {
        [columnId]: value,
      });
      if (response.success) {
        toaster.success("声音列表已更新");
      } else {
        toaster.error(response.message || "声音列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  const showDeleteConfirm = (id?: Voice["id"]) => {
    if (id) {
      setToBeDelete(voices.find(({ id: cid }) => cid === id));
    } else {
      setToBeDelete(undefined);
    }
  };

  const handleDelete = async () => {
    if (toBeDelete) {
      try {
        const response = await deleteVoiceById(toBeDelete.id);
        if (response.success) {
          toaster.success("声音删除成功");
          setToBeDelete(undefined);
        } else {
          toaster.error(response.message || "声音删除失败");
        }
      } catch {
        toaster.error("删除失败，请重试");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const form = useForm<VoiceCreateSchemaType>({
    resolver: zodResolver(createVoiceSchema),
    defaultValues: {
      name: "",
    },
  });

  const { handleSubmit, setError, reset } = form;

  const setErrors = (errors: Record<string, string>) => {
    Object.entries(errors).forEach(([key, value]) => {
      setError(key as keyof VoiceCreateSchemaType, { message: value });
    });
  };

  const handleCreateVoice = handleSubmit(async (data) => {
    setIsLoading(true);
    const response = await createVoiceAction(data);
    if (response.success) {
      toaster.success("声音创建成功");
      reset();
      resetSearch();
      setShowCreateModal(false);
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "声音创建失败");
    }
    setIsLoading(false);
  });

  const handleShowShelfDrawer = (open: boolean, voice?: Voice) => {
    setVoice(voice);
    setShowShelfDrawer(open);
  };

  return {
    voices,
    handlePageChange,
    handleSortChange,
    total,
    pageIndex,
    pageSize,
    sorting,
    handleUpdateVoice,
    isLoading,
    ttsModelOptions,
    showCreateModal,
    setShowCreateModal,
    showDeleteConfirm,
    handleDelete,
    canDelete,
    canEdit,
    toBeDelete,
    handleCreateVoice,
    form,
    handleSearch,
    resetSearch,
    filterForm,
    voice,
    setVoice,
    canShelf,
    handleShowShelfDrawer,
    showShelfDrawer,
    canView,
  };
};

const [useVoice, VoiceProvider] = createHookedContext(useHook);
export { useVoice, VoiceProvider };
