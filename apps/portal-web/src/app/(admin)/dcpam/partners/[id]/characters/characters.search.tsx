"use client";

import { useCharacters } from "@/app/(admin)/dcpam/partners/[id]/characters/use-characters";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";
import { FormTagSelect } from "@/features/character";
import { FormShelfStatusSelect } from "@/features/common/shelf";
import { FormTunedLlmSelect } from "@/features/tuned-llm";

function CharactersSearchBar() {
  const { reset, handleSearch, filterForm } = useCharacters();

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
        <FormTagSelect
          control={filterForm.control}
          multiple
          searchAble
          name="tagIds"
          placeholder="标签"
          allowClear
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "大模型",
      name: "tunedLLMId",
      renderComponent: (
        <FormTunedLlmSelect
          control={filterForm.control}
          name="tunedLLMId"
          placeholder="大模型"
          allowClear
          searchAble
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

export default CharactersSearchBar;
