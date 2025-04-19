"use client";

import { FormInput, FormSelect } from "@repo/ui/forms";

import { useCharactersInSeries } from "@/app/(admin)/dcps/series/[id]/characters/use-characters";
import { SearchForm } from "@/components/search-form";

function CharactersSearchBarInSeries() {
  const { reset, handleSearch, filterControl, statusOptions, tagsOptions } =
    useCharactersInSeries();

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
      name: "name",
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="name"
          name="name"
          placeholder="角色名称"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "角色标签",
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
          placeholder="角色标签"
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

export default CharactersSearchBarInSeries;
