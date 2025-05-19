"use client";

import { FormSelect } from "@repo/ui/forms";

import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { SearchForm } from "@/components/search-form";

function BaseInfoSearchBar() {
  const { filterForm, reset, handleSearch, tagOptions, genderOptions } =
    useCharacter();
  const baseColumns = [
    {
      label: "角色性别",
      name: "gender",
      renderComponent: (
        <FormSelect
          className="w-full grow border-0 text-base"
          control={filterForm.control}
          id="gender"
          name="gender"
          options={genderOptions}
          placeholder="角色性别"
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
          className="w-full grow border-0 text-base"
          control={filterForm.control}
          id="tagIds"
          isMulti
          name="tagIds"
          options={tagOptions}
          placeholder="标签"
          showClear
          size="sm"
        />
      ),
    },
  ];

  return (
    <SearchForm
      columns={baseColumns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}

export default BaseInfoSearchBar;
