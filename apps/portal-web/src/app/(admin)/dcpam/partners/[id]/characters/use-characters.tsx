"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import { setResourcePolicy } from "@/app/(admin)/dcpam/partners/[id]/characters/action";
import type { SortingState } from "@/components/data-table";
import { type TableInstaceProps } from "@/components/data-table/data-table";
import { useAuthContext } from "@/contexts/auth";
import type {
  CharacterWithResourcePolicy,
  Tag,
  TunedLLM,
} from "@/features/character";
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { permissions } from "@/lib/route";

import {
  searchCharacterSchema,
  type SearchCharacterSchemaType,
} from "./schema";

interface HookProp {
  characters: CharacterWithResourcePolicy[];
  tunedLlm: TunedLLM[];
  tags: Tag[];
  scope: string;
  partnerId: string;
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  characters,
  tunedLlm,
  tags,
  scope,
  partnerId,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [characterInfo, setCharacterInfo] =
    useState<CharacterWithResourcePolicy>();
  const [showCharacterInfo, setShowCharacterInfo] = useState(false);
  const [showResourcePolicyOptionModal, setShowResourcePolicyOptionModal] =
    useState<boolean>(false);
  const [
    showAllResourcePolicyOptionModal,
    setShowAllResourcePolicyOptionModal,
  ] = useState(false);
  const [showBatchProgressModal, setShowBatchProgressModal] = useState(false);
  const [batchOperationType, setBatchOperationType] = useState<
    "put" | "remove" | undefined
  >(undefined);
  const [amount, setAmount] = useState(0);

  const [isAllListed, setIsAllListed] = useState<boolean>(false);
  const [isAllUnlisted, setIsAllUnlisted] = useState<boolean>(false);
  const [isDisabled, setIsDisabled] = useState<boolean>(false);

  useEffect(() => {
    const listedCount = characters.filter((char) => char.resourcePolicy).length;
    const unlistedCount = characters.filter(
      (char) => !char.resourcePolicy,
    ).length;

    setIsAllListed(listedCount === characters.length || !characters.length);
    setIsAllUnlisted(unlistedCount === characters.length || !characters.length);
  }, [characters]);

  const tableInstance =
    useRef<TableInstaceProps<CharacterWithResourcePolicy>>(null);

  const {
    state: { user },
  } = useAuthContext();
  useEffect(() => {
    const requiredPermissions = [permissions.dcpam.edit];
    const userPermissions = user?.permissions ?? [];
    const hasPermission = requiredPermissions.some((permission) =>
      userPermissions.includes(permission),
    );
    setIsDisabled(!hasPermission);
  }, [user]);

  const tunedLlmOptions = useMemo(
    () =>
      tunedLlm.map((llm) => ({
        label: llm.name,
        value: llm.id,
      })),
    [tunedLlm],
  );

  const tagsOptions = useMemo(
    () =>
      tags.map((tag) => ({
        label: tag.name,
        value: tag.id,
      })),
    [tags],
  );

  const showResourcePolicyOperation = (
    character?: CharacterWithResourcePolicy,
  ) => {
    if (isDisabled) {
      return;
    }
    if (character) {
      setCharacterInfo(character);
      setShowResourcePolicyOptionModal(true);
    } else {
      setShowResourcePolicyOptionModal(false);
      setCharacterInfo(undefined);
    }
  };

  const showAllResourcePolicyOperation = (operation?: "put" | "remove") => {
    if (operation) {
      setAmount(tableInstance.current?.table.getRowModel().rows.length ?? 0);
      setBatchOperationType(operation);
      setShowAllResourcePolicyOptionModal(true);
    } else {
      setAmount(0);
      setBatchOperationType(undefined);
      setShowAllResourcePolicyOptionModal(false);
    }
  };

  const handleSetPolicy = async () => {
    if (!characterInfo) {
      return;
    }
    await setResourcePolicy(characterInfo, partnerId);
    showResourcePolicyOperation();
  };

  const handleSetAllPolicies = () => {
    // 关闭确认对话框，显示进度对话框
    setShowAllResourcePolicyOptionModal(false);
    setShowBatchProgressModal(true);
  };

  // 批量操作执行函数，供 BatchProgressModal 调用
  const executeBatchOperation = () => {
    const currentPageData = tableInstance.current
      ? tableInstance.current.table
          .getRowModel()
          .rows.map((row) => row.original)
      : [];

    if (!currentPageData.length || !batchOperationType) {
      return { items: [], processItem: async () => {} };
    }

    // 筛选需要处理的角色
    const charactersToProcess =
      batchOperationType === "put"
        ? currentPageData.filter((character) => !character.resourcePolicy)
        : currentPageData.filter((character) => character.resourcePolicy);

    return {
      items: charactersToProcess,
      processItem: async (item: unknown, index: number) => {
        const character = item as CharacterWithResourcePolicy;
        await setResourcePolicy(character, partnerId, index);
      },
    };
  };

  const statusOptions = [
    {
      label: "已上架",
      value: "put",
    },
    {
      label: "已下架",
      value: "remove",
    },
  ];

  const filterForm = useForm<SearchCharacterSchemaType>({
    resolver: zodResolver(searchCharacterSchema),
    defaultValues: {
      id: "",
      name_like: "",
      tagIds: [],
      tunedLLMId: "",
      status: undefined,
    },
  });

  const { handleSubmit, reset, setValue, getValues } = filterForm;

  useEffect(() => {
    parseAndSetFormValues<SearchCharacterSchemaType>(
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

  const closeBatchOperation = () => {
    setShowBatchProgressModal(false);
    setBatchOperationType(undefined);
    setAmount(0);
  };

  const cancelBatchOperation = () => {
    setBatchOperationType(undefined);
    setShowAllResourcePolicyOptionModal(false);
  };

  return {
    scope,
    characters,
    tunedLlmOptions,
    tagsOptions,
    filterForm,
    statusOptions,
    reset,
    handleSearch,
    handlePageChange,
    handleSortChange,
    total,
    pageIndex,
    pageSize,
    sorting,
    showCharacterInfo,
    setShowCharacterInfo,
    characterInfo,
    setCharacterInfo,
    showResourcePolicyOptionModal,
    showResourcePolicyOperation,
    handleSetPolicy,
    isAllListed,
    isAllUnlisted,
    isDisabled,
    showAllResourcePolicyOptionModal,
    showAllResourcePolicyOperation,
    handleSetAllPolicies,
    showBatchProgressModal,
    closeBatchOperation,
    cancelBatchOperation,
    batchOperationType,
    amount,
    tableInstance,
    executeBatchOperation,
  };
};

const [useCharacters, CharactersProvider] = createHookedContext(useHook);
export { CharactersProvider, useCharacters };
