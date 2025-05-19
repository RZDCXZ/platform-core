"use client";

import { FormSelect } from "@repo/ui/forms";

import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { SearchForm } from "@/components/search-form";

function TechInfoSearchBar() {
  const { filterForm, reset, handleSearch, voiceOptions, tunedLlmOptions } =
    useCharacter();

  const techColumns = [
    {
      label: "声音资源",
      name: "voiceId",
      renderComponent: (
        <FormSelect
          className="w-full grow border-0 text-base"
          control={filterForm.control}
          id="voiceId"
          name="voiceId"
          options={voiceOptions}
          placeholder="声音资源"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "预训练大模型",
      name: "tunedLLMId",
      renderComponent: (
        <FormSelect
          className="w-full grow border-0 text-base"
          control={filterForm.control}
          id="tunedLLMId"
          name="tunedLLMId"
          options={tunedLlmOptions}
          placeholder="预训练大模型"
          showClear
          size="sm"
        />
      ),
    },
  ];

  return (
    <SearchForm
      columns={techColumns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}

export default TechInfoSearchBar;
