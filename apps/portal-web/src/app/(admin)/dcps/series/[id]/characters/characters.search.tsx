"use client";

import { useCharactersInSeries } from "@/app/(admin)/dcps/series/[id]/characters/use-characters";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";
import { FormTagSelect } from "@/features/character";
import { FormShelfStatusSelect } from "@/features/common/shelf";

function CharactersSearchBarInSeries() {
  const { reset, handleSearch, filterForm } =
    useCharactersInSeries();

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
      name: "name",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="name"
          name="name"
          placeholder="角色名称"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "角色标签",
      name: "tagIds",
      renderComponent: (
        <FormTagSelect
          control={filterForm.control}
          multiple
          name="tagIds"
          placeholder="角色标签"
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
          classNames="w-full grow border-0 p-0 text-xs"
          control={filterForm.control}
          name="status"
          allowClear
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

export default CharactersSearchBarInSeries;
