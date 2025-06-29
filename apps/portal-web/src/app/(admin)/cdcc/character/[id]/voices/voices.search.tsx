"use client";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

import { useVoice } from "./use-voices";

function VoiceSearchBar() {
  const { reset, handleSearch, statusOptions, filterForm, ttsModelsOptions } =
    useVoice();

  const searchColumns = [
    {
      label: "声音名称",
      name: "name",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          name="name"
          placeholder="声音名称"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "声音模型",
      name: "ttsModelId",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="ttsModelId"
          options={ttsModelsOptions}
          placeholder="大模型"
          searchAble
          allowClear
          classNames="border-0 p-0"
        />
      ),
    },
    {
      label: "上下架状态",
      name: "status",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="status"
          options={statusOptions}
          placeholder="上下架状态"
          allowClear
          classNames="border-0 p-0"
        />
      ),
    },
  ];

  return (
    <SearchForm
      columns={searchColumns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}

export default VoiceSearchBar;
