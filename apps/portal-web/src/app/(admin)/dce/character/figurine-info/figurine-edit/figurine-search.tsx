"use client";

import { useFigurine } from "@/app/(admin)/dce/character/figurine-info/use-figurine";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

function FigurineSearchBar() {
  const { filterForm, resetSearch, handleSearch } = useFigurine();

  const figurineColumns = [
    {
      label: "小塑像名称",
      name: "name_like",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="name_like"
          name="name_like"
          placeholder="请输入小塑像名称"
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
      onReset={resetSearch}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}

export default FigurineSearchBar;
