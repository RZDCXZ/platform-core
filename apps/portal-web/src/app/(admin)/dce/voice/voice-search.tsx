"use client";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

import { useVoice } from "./use-voice";

export function VoiceSearchBar() {
  const { filterForm, reset, handleSearch, labelOptions } = useVoice();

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
    {
      label: "Label",
      name: "labelIds",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="labelIds"
          options={labelOptions}
          multiple
          searchAble
          placeholder="请选择Label"
          allowClear
          classNames="border-0 p-0 text-xs"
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
