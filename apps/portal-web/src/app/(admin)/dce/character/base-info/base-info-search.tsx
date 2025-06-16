"use client";

import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { FormSelect } from "@/components/forms/select";
import { searchFormSelectClassNames } from "@/components/forms/select/class";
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
        <FormSelect
          control={filterForm.control}
          id="gender"
          name="gender"
          options={genderOptions}
          placeholder="请选择"
          allowClear
          classNames={searchFormSelectClassNames}
        />
      ),
    },
    {
      label: "标签",
      name: "tagIds",
      renderComponent: (
        <FormSelect
          control={filterForm.control}
          id="tagIds"
          isMulti
          name="tagIds"
          options={tagOptions}
          placeholder="请选择"
          allowClear
          classNames={searchFormSelectClassNames}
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
