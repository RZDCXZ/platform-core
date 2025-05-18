"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";

import type { SortingState } from "@/components/data-table";
import type { Tag, Character } from "@/features/character";
import type { ChatTopic } from "@/features/chat-topics";
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";

import { searchCharacterSchema } from "./schema";

import type { SearchCharacterSchemaType } from "./schema";

interface HookProp {
  tags: Tag[];
  chatTopics: ChatTopic[];
  characters: Character[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  characters,
  tags,
  chatTopics,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tagsOptions = useMemo(
    () =>
      tags.map((tag) => ({
        label: tag.name,
        value: tag.id,
      })),
    [tags],
  );
  const chatTopicOptions = useMemo(
    () =>
      chatTopics.map((chatTopic) => ({
        label: chatTopic.title,
        value: chatTopic.id,
      })),
    [chatTopics],
  );
  const {
    control: filterControl,
    setValue,
    reset,
    handleSubmit,
    getValues,
  } = useForm({
    resolver: zodResolver(searchCharacterSchema),
    defaultValues: {
      name_like: "",
      id: "",
      series: "",
      gender: "",
      tagIds: [],
      designer: {
        name: "",
      },
      animator: {
        name: "",
      },
      albumIds: [],
      chatThemeIds: [],
      chatTopicTitle: [],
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
    reset,
    characters,
    tagsOptions,
    chatTopicOptions,
    filterControl,
    handleSearch,
    handlePageChange,
    handleSortChange,
    total,
    pageIndex,
    pageSize,
    sorting,
  };
};

const [useCharacters, CharactersProvider] = createHookedContext(useHook);
export { useCharacters, CharactersProvider };
