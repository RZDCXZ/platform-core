"use client";

import { FormInput } from "@repo/ui/forms";

import { SearchForm } from "@/components/search-form";

import { useCharacter } from "../use-character";

function TriggerInfoSearchBar() {
  const { filterControl, reset, handleSearch, voiceOptions } = useCharacter();

  const triggerColumns = [
    {
      label: "角色名称",
      name: "name",
      renderComponent: (
        <FormInput
          className="w-full flex-grow border-0 text-base"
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
