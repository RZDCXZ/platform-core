"use client";

import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

function BaseInfoSearchBar() {
  const { filterForm, reset, handleSearch, tagOptions, genderOptions } =
    useCharacter();
  const baseColumns = [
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
          maxTagCount={1}
          name="tagIds"
          options={tagOptions}
          searchAble
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0"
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
