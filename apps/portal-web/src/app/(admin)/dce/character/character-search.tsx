"use client";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";
import { genderOptions } from "@/features/character/dto";

import { useCharacter } from "./use-character";

function CharacterSearchBar() {
  const {
    filterForm,
    reset,
    handleSearch,
    tagOptions,
    voiceOptions,
    tunedLlmOptions,
    labelOptions,
  } = useCharacter();

  const columns = [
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
      label: "角色性别",
      name: "gender",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="gender"
          options={genderOptions}
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0"
        />
      ),
    },
    {
      label: "标签",
      name: "tagIds",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          multiple
          name="tagIds"
          options={tagOptions}
          searchAble
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0"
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
          classNames="border-0 p-0"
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

export default CharacterSearchBar;
