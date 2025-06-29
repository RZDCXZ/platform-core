"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";

import type { SortingState } from "@/components/data-table";
import type { Tag, Character } from "@/features/character";
import type { ChatTopic } from "@/features/chat-topics";
import { type Voice } from "@/features/voice";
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
  voices: Voice[];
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
  voices,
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
  const voiceOptions = useMemo(
    () =>
      voices.map((voice) => ({
        label: voice.name,
        value: voice.id,
      })),
    [voices],
  );
  const filterForm = useForm({
    resolver: zodResolver(searchCharacterSchema),
    defaultValues: {
      name_like: "",
      id: "",
      series: "",
      gender: "",
      tagIds: [],
      designerName: "",
      animatorName: "",
      albumIds: [],
      chatThemeIds: [],
      chatTopicIds: [],
      voiceIds: [],
    },
  });
  const { setValue, reset, handleSubmit, getValues } = filterForm;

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
    voiceOptions,
    handleSearch,
    handlePageChange,
    handleSortChange,
    total,
    pageIndex,
    pageSize,
    sorting,
    filterForm,
  };
};

const [useCharacters, CharactersProvider] = createHookedContext(useHook);
export { useCharacters, CharactersProvider };
