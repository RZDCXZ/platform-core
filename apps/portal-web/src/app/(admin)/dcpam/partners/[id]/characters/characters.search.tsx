"use client";

import { useCharacters } from "@/app/(admin)/dcpam/partners/[id]/characters/use-characters";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

function CharactersSearchBar() {
  const {
    reset,
    handleSearch,
    filterForm,
    statusOptions,
    tunedLlmOptions,
    tagsOptions,
  } = useCharacters();

  const searchColumns = [
    {
      label: "角色 ID",
      name: "id",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="id"
          name="id"
          placeholder="角色 ID"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "角色名称",
      name: "name_like",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="name_like"
          name="name_like"
          placeholder="角色名称"
          allowClear
          classNames={searchFormInputClassName}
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
          maxTagCount={1}
          searchAble
          name="tagIds"
          options={tagsOptions}
          placeholder="标签"
          allowClear
          classNames="border-0 p-0"
        />
      ),
    },
    {
      label: "大模型",
      name: "tunedLLMId",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="tunedLLMId"
          options={tunedLlmOptions}
          placeholder="大模型"
          allowClear
          searchAble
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

export default CharactersSearchBar;
