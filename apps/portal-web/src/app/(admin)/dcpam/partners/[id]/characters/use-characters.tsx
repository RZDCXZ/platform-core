"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import {
  setAccessPolicy,
  setAllAccessPolicies,
} from "@/app/(admin)/dcpam/partners/[id]/characters/action";
import type { SortingState } from "@/components/data-table";
import { useAuthContext } from "@/contexts/auth";
import type {
  CharacterWithAccessPolicy,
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

import type { TableInstaceProps } from "node_modules/@repo/ui/src/components/data-table/data-table";

interface HookProp {
  characters: CharacterWithAccessPolicy[];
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
    useState<CharacterWithAccessPolicy>();
  const [showCharacterInfo, setShowCharacterInfo] = useState(false);
  const [showAccessPolicyOptionModal, setShowAccessPolicyOptionModal] =
    useState<boolean>(false);
  const [showAllAccessPolicyOptionModal, setShowAllAccessPolicyOptionModal] =
    useState<boolean>(false);
  const [amount, setAmount] = useState(0);
  const [isAllListed, setIsAllListed] = useState<boolean>(false);
  const [isAllUnlisted, setIsAllUnlisted] = useState<boolean>(false);

  const [isDisabled, setIsDisabled] = useState<boolean>(false);
  useEffect(() => {
    const listedCount = characters.filter((char) => char.accessPolicy).length;
    const unlistedCount = characters.filter(
      (char) => !char.accessPolicy,
    ).length;

    setIsAllListed(listedCount === characters.length || !characters.length);
    setIsAllUnlisted(unlistedCount === characters.length || !characters.length);
  }, [characters]);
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
  const tableInstance =
    useRef<TableInstaceProps<CharacterWithAccessPolicy>>(null);

  const [batchOperationType, setBatchOperationType] = useState<
    "put" | "remove" | undefined
  >(undefined);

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

  const showAccessPolicyOperation = (character?: CharacterWithAccessPolicy) => {
    if (isDisabled) {
      return;
    }
    if (character) {
      setCharacterInfo(character);
      setShowAccessPolicyOptionModal(true);
    } else {
      setShowAccessPolicyOptionModal(false);
      setCharacterInfo(undefined);
    }
  };

  const showAllAccessPolicyOperation = (operation?: "put" | "remove") => {
    if (operation) {
      setAmount(tableInstance.current?.table.getRowModel().rows.length ?? 0);
      setBatchOperationType(operation);
      setShowAllAccessPolicyOptionModal(true);
    } else {
      setAmount(0);
      setBatchOperationType(undefined);
      setShowAllAccessPolicyOptionModal(false);
    }
  };

  const handleSetPolicy = async () => {
    if (!characterInfo) {
      return;
    }
    await setAccessPolicy(characterInfo, scope, partnerId);
    showAccessPolicyOperation();
  };

  const handleSetAllPolicies = async () => {
    const currentPageData = tableInstance.current
      ? tableInstance.current.table
          .getRowModel()
          .rows.map((row) => row.original)
      : [];
    if (currentPageData.length && batchOperationType) {
      await setAllAccessPolicies(
        {
          characters: currentPageData,
          scope,
          partnerId,
        },
        batchOperationType,
      );
    }
    showAllAccessPolicyOperation();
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

  const {
    control: filterControl,
    handleSubmit,
    reset,
    setValue,
    getValues,
  } = useForm<SearchCharacterSchemaType>({
    resolver: zodResolver(searchCharacterSchema),
    defaultValues: {
      id: "",
      name_like: "",
      tagIds: [],
      tunedLLMId: "",
      status: undefined,
    },
  });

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
  return {
    scope,
    characters,
    tunedLlmOptions,
    tagsOptions,
    filterControl,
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
    showAccessPolicyOptionModal,
    showAccessPolicyOperation,
    handleSetPolicy,
    handleSetAllPolicies,
    showAllAccessPolicyOperation,
    showAllAccessPolicyOptionModal,
    batchOperationType,
    tableInstance,
    amount,
    isAllListed,
    isAllUnlisted,
    isDisabled,
  };
};

const [useCharacters, CharactersProvider] = createHookedContext(useHook);
export { CharactersProvider, useCharacters };
