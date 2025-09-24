"use client";

import { FormDateRangePicker } from "@/components/forms/date-range-picker";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

import { useAudioTrack } from "./use-audio-track";

export function AudioTrackSearchBar() {
  const { filterForm, reset, handleSearch } = useAudioTrack();

  const columns = [
    {
      label: "数字内容名称",
      name: "title_like",
      width: 400,
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="title_like"
          name="title_like"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "作者",
      name: "artist_like",
      width: 400,
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="artist_like"
          name="artist_like"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },

    {
      label: "标签",
      name: "tags",
      width: 400,
      renderComponent: (
        <FormInput
          control={filterForm.control}
          name="tags"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "更新时间",
      name: "updateAt",
      width: 400,
      renderComponent: (
        <FormDateRangePicker
          name="updateAt"
          classNames={searchFormInputClassName}
          control={filterForm.control}
          showTime
        />
      ),
    },
  ];

  return (
    <SearchForm
      columns={columns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}
