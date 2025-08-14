"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import type { SortingState, UpdateFieldDto } from "@/components/data-table";
import { useAuthContext } from "@/contexts/auth";
import { type Character, type Tag, type TunedLLM } from "@/features/character";
import { toGenderName, toTypeName } from "@/features/character/dto";
import type { Voice } from "@/features/voice";
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { checkPermission, permissions } from "@/lib/route";

import {
  createCharacterAction,
  deleteCharacterAction,
  updateCharacterAction,
} from "./action";
import { createCharacterSchema, searchDceCharacterSchema } from "./schema";

import type {
  CreateCharacterSchemaType,
  SearchDceCharacterSchemaType,
} from "./schema";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  voices?: Voice[];
  tags?: Tag[];
  tunedLlms?: TunedLLM[];
  characters: Character[];
}

const useHook = ({
  pageIndex,
  pageSize,
  sorting,
  total,
  voices = [],
  tags = [],
  tunedLlms = [],
  characters,
}: HookProp) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [toBeDelete, setToBeDelete] = useState<Character>();
  const [canDelete, setCanDelete] = useState<boolean>(false);
  const [canEdit, setCanEdit] = useState<boolean>(false);
  const [canView, setCanView] = useState<boolean>(false);
  const [canShelf, setCanShelf] = useState<boolean>(false);
  const [showShelfDrawer, setShowShelfDrawer] = useState<boolean>(false);
  const [character, setCharacter] = useState<Character | undefined>(undefined);
  const [openDrawer, setOpenDrawer] = useState<string | false>(false);

  const typeOptions = useMemo(
    () => [
      {
        label: toTypeName("IP"),
        value: "IP",
      },
      {
        label: toTypeName("PRESET"),
        value: "PRESET",
      },
    ],
    [],
  );
  const genderOptions = useMemo(
    () => [
      {
        label: toGenderName("FEMALE"),
        value: "FEMALE",
      },
      {
        label: toGenderName("MALE"),
        value: "MALE",
      },
      {
        label: toGenderName("UNKNOWN"),
        value: "UNKNOWN",
      },
    ],
    [],
  );
  const voiceOptions = useMemo(
    () =>
      voices.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [voices],
  );

  const tagOptions = useMemo(
    () =>
      tags.map((item) => ({
        label: item.name,
        value: item.id,
        color: item.color,
      })),
    [tags],
  );

  const tunedLlmOptions = useMemo(
    () =>
      tunedLlms.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [tunedLlms],
  );

  const filterForm = useForm<SearchDceCharacterSchemaType>({
    resolver: zodResolver(searchDceCharacterSchema),
    defaultValues: {
      voiceId: "",
      tunedLLMId: "",
      gender: "",
      tagIds: [],
      name_like: "",
    },
  });

  const { handleSubmit, reset, setValue, getValues } = filterForm;

  useEffect(() => {
    parseAndSetFormValues<SearchDceCharacterSchemaType>(
      searchParams,
      setValue,
      getValues,
    );
  }, [searchParams, setValue, getValues]);

  const handleSearch = handleSubmit((data) => {
    const currentTab = searchParams.get("tab");
    const queryString = generateQueryString({
      ...data,
      pageIndex: 0,
      pageSize,
      sort: sorting,
      ...(currentTab && { tab: currentTab }),
    });
    router.push(`?${queryString}`);
  });

  const handlePageChange = (index: number, size: number) => {
    const currentTab = searchParams.get("tab");
    const queryString = generateQueryString({
      ...getValues(),
      pageIndex: index,
      pageSize: size,
      sort: sorting,
      ...(currentTab && { tab: currentTab }),
    });
    router.push(`?${queryString}`);
  };

  const handleSortChange = (sortingState: SortingState) => {
    const currentTab = searchParams.get("tab");
    const queryString = generateQueryString({
      ...getValues(),
      pageIndex: 0,
      pageSize,
      sort: sortingStateToString(sortingState),
      ...(currentTab && { tab: currentTab }),
    });
    router.push(`?${queryString}`);
  };

  const handleUpdateCharacter = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    setIsLoading(true);
    const _character = characters[rowIndex];
    try {
      // 处理批量更新
      const updatePayload =
        columnId === "_batch"
          ? (value as Record<string, unknown>)
          : { [columnId]: value };

      const response = await updateCharacterAction(
        _character.id,
        updatePayload,
      );
      if (response.success) {
        toaster.success("角色列表更新成功");
      } else {
        toaster.error(response.message || "角色列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateCharacterAuthorInfo = async ({
    id,
    designer,
    animator,
  }: {
    id: Character["id"];
    designer?: Character["designer"];
    animator?: Character["animator"];
  }) => {
    setIsLoading(true);
    try {
      const response = await updateCharacterAction(id, {
        designer,
        animator,
      });
      if (response.success) {
        toaster.success("角色列表更新成功");
      } else {
        toaster.error(response.message || "角色列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  const createForm = useForm<CreateCharacterSchemaType>({
    resolver: zodResolver(createCharacterSchema),
    defaultValues: {
      name: "",
      type: undefined,
    },
  });
  const {
    handleSubmit: handleSubmitCreate,
    reset: resetCreate,
    setError: setErrorCreate,
  } = createForm;

  const handleCreateCharacter = handleSubmitCreate(async (data) => {
    setIsLoading(true);
    const response = await createCharacterAction({
      ...data,
    });
    if (response.success) {
      toaster.success("角色创建成功");
      resetCreate();
      reset();
      setShowCreateModal(false);
    } else if (response.errors) {
      Object.entries(response.errors).forEach(([key, value]) => {
        setErrorCreate(key as keyof CreateCharacterSchemaType, {
          message: value,
        });
      });
    } else {
      toaster.error(response.message || "角色创建失败");
    }
    setIsLoading(false);
  });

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

  const showDeleteConfirm = (id?: Character["id"]) => {
    if (!id) {
      setToBeDelete(undefined);
    } else {
      setToBeDelete(characters.find(({ id: cid }) => cid === id));
    }
  };

  const handleDelete = async () => {
    if (toBeDelete) {
      setIsLoading(true);
      try {
        const response = await deleteCharacterAction(toBeDelete.id);
        if (response.success) {
          toaster.success("角色删除成功");
          showDeleteConfirm();
        } else {
          toaster.error(response.message || "角色删除失败");
        }
      } catch {
        toaster.error("删除失败，请重试");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleShowShelfDrawer = (open: boolean, character?: Character) => {
    setCharacter(character);
    setShowShelfDrawer(open);
  };

  return {
    pageIndex,
    pageSize,
    sorting,
    total,
    filterForm,
    handleSearch,
    reset,
    voiceOptions,
    tagOptions,
    genderOptions,
    typeOptions,
    tunedLlmOptions,
    characters,
    handleSortChange,
    handlePageChange,
    handleUpdateCharacter,
    createForm,
    handleCreateCharacter,
    showCreateModal,
    setShowCreateModal,
    isLoading,
    canDelete,
    canEdit,
    canView,
    toBeDelete,
    showDeleteConfirm,
    handleDelete,
    handleUpdateCharacterAuthorInfo,
    character,
    setCharacter,
    openDrawer,
    setOpenDrawer,
    canShelf,
    handleShowShelfDrawer,
    showShelfDrawer,
  };
};

const [useCharacter, CharacterProvider] = createHookedContext(useHook);
export { CharacterProvider, useCharacter };
