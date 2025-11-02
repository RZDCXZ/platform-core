"use client";

import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";
import { FormShelfStatusSelect } from "@/features/common/shelf";
import { FormTtsModelSelect } from "@/features/voice";

import { useVoice } from "./use-voices";

function VoiceSearchBar() {
  const { reset, handleSearch, filterForm } = useVoice();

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
        <FormTtsModelSelect
          control={filterForm.control}
          name="ttsModelId"
          placeholder="声音模型"
          searchAble
          allowClear
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "上下架状态",
      name: "status",
      renderComponent: (
        <FormShelfStatusSelect
          control={filterForm.control}
          name="status"
          allowClear
          classNames="border-0 p-0 text-xs"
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
