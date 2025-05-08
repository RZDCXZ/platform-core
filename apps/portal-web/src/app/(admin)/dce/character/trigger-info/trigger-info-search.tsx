"use client";

import { FormInput } from "@repo/ui/forms";

import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { SearchForm } from "@/components/search-form";

function TriggerInfoSearchBar() {
  const { filterControl, reset, handleSearch } = useCharacter();

  const triggerColumns = [
    {
      label: "角色名称",
      name: "name",
      renderComponent: (
        <FormInput
          className="w-full grow border-0 text-base"
          control={filterControl}
          id="name"
          name="name"
          placeholder="请输入"
          showClear
          size="sm"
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
    />
  );
}

export default TriggerInfoSearchBar;
