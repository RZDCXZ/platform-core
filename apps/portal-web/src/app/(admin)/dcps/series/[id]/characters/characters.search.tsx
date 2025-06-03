"use client";

import { useCharactersInSeries } from "@/app/(admin)/dcps/series/[id]/characters/use-characters";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { FormSelect } from "@/components/forms/select";
import { searchFormSelectClassNames } from "@/components/forms/select/class";
import { SearchForm } from "@/components/search-form";

function CharactersSearchBarInSeries() {
  const { reset, handleSearch, filterForm, statusOptions, tagsOptions } =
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
        <FormSelect
          control={filterForm.control}
          id="tagIds"
          instanceId="tagIds"
          isMulti
          name="tagIds"
          options={tagsOptions}
          placeholder="角色标签"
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
          className="w-full grow border-0 text-base"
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

export default CharactersSearchBarInSeries;
