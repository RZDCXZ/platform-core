"use client";

import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

function TechInfoSearchBar() {
  const { filterForm, reset, handleSearch, voiceOptions, tunedLlmOptions } =
    useCharacter();

  const techColumns = [
    {
      label: "角色名称",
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
      label: "声音资源",
      name: "voiceId",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="voiceId"
          options={voiceOptions}
          placeholder="请选择"
          allowClear
          searchAble
          classNames="border-0 p-0"
        />
      ),
    },
    {
      label: "预训练大模型",
      name: "tunedLLMId",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="tunedLLMId"
          options={tunedLlmOptions}
          placeholder="请选择"
          allowClear
          searchAble
          classNames="border-0 p-0"
        />
      ),
    },
  ];

  return (
    <SearchForm
      columns={techColumns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}

export default TechInfoSearchBar;
