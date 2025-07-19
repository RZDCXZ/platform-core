"use client";

import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

import { useVoice } from "./use-voice";

export function VoiceSearchBar() {
  const { filterForm, resetSearch, handleSearch } = useVoice();

  const columns = [
    {
      label: "声音名称",
      name: "name_like",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="name_like"
          name="name_like"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
  ];

  return (
    <SearchForm
      columns={columns}
      isLoading={false}
      onReset={resetSearch}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}
