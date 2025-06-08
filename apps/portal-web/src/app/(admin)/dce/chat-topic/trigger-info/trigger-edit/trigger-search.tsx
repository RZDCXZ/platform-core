"use client";

import { useTrigger } from "@/app/(admin)/dce/chat-topic/trigger-info/use-trigger";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

function TriggerSearchBar() {
  const { filterForm, resetSearch, handleSearch } = useTrigger();

  const triggerColumns = [
    {
      label: "key",
      name: "key",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="key"
          name="key"
          placeholder="请输入key"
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
      onReset={resetSearch}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}

export default TriggerSearchBar;
