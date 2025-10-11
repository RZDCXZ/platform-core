"use client";

import { useState } from "react";

import { AudioTrack } from "@/features/audio-track/type";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchAudioTrackSchema, SearchAudioTrackSchemaType } from "./schema";

interface HookProp {
  audioTracks: AudioTrack[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  suggestTags: string[];
}

const useHook = ({
  audioTracks,
  pageSize,
  pageIndex,
  sorting,
  total,
  suggestTags,
}: HookProp) => {
  const [selectedAudioTrack, setSelectedAudioTrack] = useState<
    AudioTrack | undefined
  >(undefined);
  const searchList = useSearchList<SearchAudioTrackSchemaType>({
    defaultValues: {
      title_like: "",
      artist_like: "",
      tags: "",
      updateAt: {
        start: null,
        end: null,
      },
    },
    schema: searchAudioTrackSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  const [toBeDelete, setToBeDelete] = useState<AudioTrack>();
  const showDeleteConfirm = (id?: AudioTrack["id"]) => {
    if (id) {
      setToBeDelete(audioTracks.find(({ id: aid }) => aid === id));
    } else {
      setToBeDelete(undefined);
    }
  };

  return {
    ...searchList,
    audioTracks,
    total,
    suggestTags,
    selectedAudioTrack,
    setSelectedAudioTrack,
    showDeleteConfirm,
    toBeDelete,
    setToBeDelete,
  };
};

const [useAudioTrack, AudioTrackProvider] = createHookedContext(useHook);
export { AudioTrackProvider, useAudioTrack };
