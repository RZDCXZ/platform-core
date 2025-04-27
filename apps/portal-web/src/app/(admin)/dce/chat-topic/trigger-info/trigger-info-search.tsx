"use client";

import { FormInput } from "@repo/ui/forms";

import { SearchForm } from "@/components/search-form";

import { useChatTopic } from "../use-chat-topic";

function TriggerInfoSearchBar() {
  const { filterControl, reset, handleSearch } = useChatTopic();

  const triggerColumns = [
    {
      label: "聊天主题标题",
      name: "title_like",
      renderComponent: (
        <FormInput
          className="w-full flex-grow border-0 text-base"
          control={filterControl}
          id="title_like"
          name="title_like"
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
