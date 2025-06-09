"use client";

import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { FormSelect } from "@/components/forms/select";
import { searchFormSelectClassNames } from "@/components/forms/select/class";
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
        <FormSelect
          control={filterForm.control}
          id="ttsModelId"
          name="ttsModelId"
          options={ttsModelsOptions}
          placeholder="大模型"
          allowClear
          classNames={searchFormSelectClassNames}
        />
      ),
    },
    {
      label: "上下架状态",
      name: "status",
      renderComponent: (
        <FormSelect
          control={filterForm.control}
          id="status"
          name="status"
          options={statusOptions}
          placeholder="上下架状态"
          allowClear
          classNames={searchFormSelectClassNames}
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
