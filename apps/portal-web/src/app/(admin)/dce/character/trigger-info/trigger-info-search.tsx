"use client";

import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

function TriggerInfoSearchBar() {
  const { filterForm, reset, handleSearch } = useCharacter();

  const triggerColumns = [
    {
      label: "角色名称",
      name: "name",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="name"
          name="name"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
  ];

  return (
    <SearchForm
      columns={triggerColumns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}

export default TriggerInfoSearchBar;
