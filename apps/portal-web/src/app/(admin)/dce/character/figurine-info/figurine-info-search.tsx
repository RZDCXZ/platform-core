"use client";

import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

function FigurineInfoSearchBar() {
  const { filterForm, reset, handleSearch } = useCharacter();

  const figurineColumns = [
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
  ];

  return (
    <SearchForm
      columns={figurineColumns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}

export default FigurineInfoSearchBar;
