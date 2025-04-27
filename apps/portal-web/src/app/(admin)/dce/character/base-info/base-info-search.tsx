"use client";

import { FormSelect } from "@repo/ui/forms";

import { SearchForm } from "@/components/search-form";
import { useCharacter } from "../use-character";

function BaseInfoSearchBar() {
  const { filterControl, reset, handleSearch, tagOptions, genderOptions } =
    useCharacter();
  const baseColumns = [
    {
      label: "角色性别",
      name: "gender",
      renderComponent: (
        <FormSelect
          className="w-full flex-grow border-0 text-base"
          control={filterControl}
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
          className="w-full flex-grow border-0 text-base"
          control={filterControl}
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
    />
  );
}

export default BaseInfoSearchBar;
