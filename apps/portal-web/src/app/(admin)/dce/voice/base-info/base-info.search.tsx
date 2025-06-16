"use client";

import { useVoice } from "@/app/(admin)/dce/voice/use-voice";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

function VoiceBaseInfoSearchBar() {
  const { filterForm, resetSearch, handleSearch } = useVoice();
  const baseColumns = [
    {
      label: "声音名称",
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
      columns={baseColumns}
      isLoading={false}
      onReset={resetSearch}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}

export default VoiceBaseInfoSearchBar;
