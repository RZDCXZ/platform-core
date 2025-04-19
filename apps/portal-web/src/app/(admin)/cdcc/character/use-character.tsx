"use client";

import { useEffect, useMemo } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import type { SortingState } from "@repo/ui/data-table";
import { useSearchParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import type { Tag, Character } from "@/features/character";
import type { ChatTopic } from "@/features/chat-topics";
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";

import type { SearchCharacterSchemaType } from "./schema";
import { searchCharacterSchema } from "./schema";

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
    () => tags.map((tag) => ({ label: tag.name, value: tag.id })),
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
    watch,
    reset,
    handleSubmit,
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
      watch,
    );
  }, [searchParams, setValue, watch]);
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
      ...watch(),
      pageIndex: index,
      pageSize: size,
      sort: sorting,
    });
    router.push(`?${queryString}`);
  };

  const handleSortChange = (sortingState: SortingState) => {
    const queryString = generateQueryString({
      ...watch(),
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
