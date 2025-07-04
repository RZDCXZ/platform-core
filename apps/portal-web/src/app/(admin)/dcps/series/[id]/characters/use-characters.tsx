"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import dayjs from "@repo/ts-utils/dayjs";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import {
  setAccessPolicyInSeries,
  setDisplayOrder,
} from "@/app/(admin)/dcps/series/[id]/characters/action";
import type { SortingState } from "@/components/data-table";
import { type TableInstaceProps } from "@/components/data-table/data-table";
import { useAuthContext } from "@/contexts/auth";
import type { CharacterWithAccessPolicy, Tag } from "@/features/character";
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { permissions, checkPermission } from "@/lib/route";

import {
  searchCharacterSchema,
  type SearchCharacterSchemaType,
} from "./schema";

import type { AccessPolicyListResult } from "@haivivi/pal-sdk-ts-fetch";

interface HookProp {
  characters: CharacterWithAccessPolicy[];
  accessPolicies: AccessPolicyListResult[];
  tags: Tag[];
  seriesNo: string;
  seriesId: string;
  seriesName: string;
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  characters,
  tags,
  seriesNo,
  seriesId,
  seriesName,
  pageSize,
  pageIndex,
  sorting,
  total,
  accessPolicies,
}: HookProp) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [characterInfo, setCharacterInfo] =
    useState<CharacterWithAccessPolicy>();
  const [showCharacterInfo, setShowCharacterInfo] = useState(false);
  const [showAccessPolicyOptionModal, setShowAccessPolicyOptionModal] =
    useState<boolean>(false);
  const [showAllAccessPolicyOptionModal, setShowAllAccessPolicyOptionModal] =
    useState<boolean>(false);

  // 批量处理进度相关状态
  const [showBatchProgressModal, setShowBatchProgressModal] = useState(false);

  const [showSortCharacterModal, setShowSortCharacterModal] = useState(false);
  const [amount, setAmount] = useState(0);
  const [sortList, setSortList] =
    useState<AccessPolicyListResult[]>(accessPolicies);
  const [isAllListed, setIsAllListed] = useState<boolean>(false);
  const [isAllUnlisted, setIsAllUnlisted] = useState<boolean>(false);

  const [listedCount, setListedCount] = useState<number>(0);

  const [isDisabled, setIsDisabled] = useState<boolean>(false);
  useEffect(() => {
    const listed = characters.filter((char) => char.accessPolicy).length;
    const unlisted = characters.filter((char) => !char.accessPolicy).length;

    setListedCount(listed);
    setIsAllListed(listed === characters.length || !characters.length);
    setIsAllUnlisted(unlisted === characters.length || !characters.length);
  }, [characters]);
  useEffect(() => {
    setSortList(accessPolicies);
  }, [accessPolicies]);

  const {
    state: { user },
  } = useAuthContext();
  useEffect(() => {
    const hasPermission = checkPermission({
      requiredPermissions: [permissions.dcps.edit],
      userPermissions: user?.permissions ?? [],
    });
    setIsDisabled(!hasPermission);
  }, [user]);
  const tableInstance =
    useRef<TableInstaceProps<CharacterWithAccessPolicy>>(null);

  const [batchOperationType, setBatchOperationType] = useState<
    "put" | "remove" | undefined
  >(undefined);

  const tagsOptions = useMemo(
    () =>
      tags.map((tag) => ({
        label: tag.name,
        value: tag.id,
      })),
    [tags],
  );

  const showAccessPolicyOperation = (character?: CharacterWithAccessPolicy) => {
    if (isDisabled) {
      return;
    }
    if (character) {
      setCharacterInfo(character);
      setShowAccessPolicyOptionModal(true);
    } else {
      setCharacterInfo(undefined);
      setShowAccessPolicyOptionModal(false);
    }
  };

  const resetSortList = () => {
    setSortList(accessPolicies);
  };

  const showAllAccessPolicyOperation = (operation?: "put" | "remove") => {
    if (operation) {
      setAmount(tableInstance.current?.table.getRowModel().rows.length ?? 0);
      setBatchOperationType(operation);
      setShowAllAccessPolicyOptionModal(true);
    } else {
      setBatchOperationType(undefined);
      setShowAllAccessPolicyOptionModal(false);
    }
  };

  const handleSetAllPolicies = () => {
    // 关闭确认对话框，显示进度对话框
    setShowAllAccessPolicyOptionModal(false);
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
        ? currentPageData.filter((character) => !character.accessPolicy)
        : currentPageData.filter((character) => character.accessPolicy);

    // 固定基准时间，确保批量操作中的时间戳稳定
    const baseTime = dayjs().unix();

    return {
      items: charactersToProcess,
      processItem: async (item: unknown, index: number) => {
        const character = item as CharacterWithAccessPolicy;
        // 传递计算好的 displayOrder，排序在前的更大
        await setAccessPolicyInSeries(
          character,
          seriesId,
          seriesNo,
          baseTime - index / 1000,
        );
      },
    };
  };

  const closeBatchOperation = () => {
    setShowBatchProgressModal(false);
    setBatchOperationType(undefined);
    setAmount(0);
  };

  const cancelBatchOperation = () => {
    setBatchOperationType(undefined);
    setShowAllAccessPolicyOptionModal(false);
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
      name: "",
      tagIds: [],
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

  const handleSetPolicy = async () => {
    if (!characterInfo) {
      return;
    }
    await setAccessPolicyInSeries(characterInfo, seriesId, seriesNo);
    showAccessPolicyOperation();
  };

  const handleSetDisplayOrder = async () => {
    const ids = sortList.map((item) => item.id ?? "");
    await setDisplayOrder(ids, seriesNo);
    setShowSortCharacterModal(false);
  };

  return {
    seriesName,
    characters,
    sortList,
    setSortList,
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
    setShowCharacterInfo,
    setCharacterInfo,
    showCharacterInfo,
    characterInfo,
    showAccessPolicyOptionModal,
    showAccessPolicyOperation,
    handleSetAllPolicies,
    showAllAccessPolicyOperation,
    showAllAccessPolicyOptionModal,
    batchOperationType,
    tableInstance,
    amount,
    listedCount,
    isAllListed,
    isAllUnlisted,
    isDisabled,
    resetSortList,
    showSortCharacterModal,
    setShowSortCharacterModal,
    handleSetPolicy,
    handleSetDisplayOrder,
    showBatchProgressModal,
    closeBatchOperation,
    cancelBatchOperation,
    executeBatchOperation,
  };
};

const [useCharactersInSeries, CharactersInSeriesProvider] =
  createHookedContext(useHook);
export { CharactersInSeriesProvider, useCharactersInSeries };
