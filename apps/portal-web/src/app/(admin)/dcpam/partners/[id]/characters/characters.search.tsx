"use client";

import { FormSelect } from "@repo/ui/forms";

import { useCharacters } from "@/app/(admin)/dcpam/partners/[id]/characters/use-characters";
import { FormInput } from "@/components/forms/input";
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
        />
      ),
    },
    {
      label: "标签",
      name: "tagIds",
      renderComponent: (
        <FormSelect
          className="w-full grow border-0 text-base"
          control={filterForm.control}
          id="tagIds"
          instanceId="tagIds"
          isMulti
          name="tagIds"
          options={tagsOptions}
          placeholder="标签"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "大模型",
      name: "tunedLLMId",
      renderComponent: (
        <FormSelect
          className="w-full grow border-0 text-base"
          control={filterForm.control}
          id="tunedLLMId"
          name="tunedLLMId"
          options={tunedLlmOptions}
          placeholder="大模型"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "上下架状态",
      name: "status",
      renderComponent: (
        <FormSelect
          className="w-full grow border-0 text-base"
          control={filterForm.control}
          id="status"
          name="status"
          options={statusOptions}
          placeholder="上下架状态"
          showClear
          size="sm"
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
