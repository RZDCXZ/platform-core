"use client";

import { FormInput, FormSelect } from "@repo/ui/forms";

import { useCharacters } from "@/app/(admin)/dcpam/partners/[id]/characters/use-characters";
import { SearchForm } from "@/components/search-form";

function CharactersSearchBar() {
  const {
    reset,
    handleSearch,
    filterControl,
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
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="id"
          name="id"
          placeholder="角色 ID"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "角色名称",
      name: "name_like",
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="name_like"
          name="name_like"
          placeholder="角色名称"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "标签",
      name: "tagIds",
      renderComponent: (
        <FormSelect
          className="w-full flex-grow border-0 text-base"
          control={filterControl}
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
          className="w-full flex-grow border-0 text-base"
          control={filterControl}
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
          className="w-full flex-grow border-0 text-base"
          control={filterControl}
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
    />
  );
}

export default CharactersSearchBar;
