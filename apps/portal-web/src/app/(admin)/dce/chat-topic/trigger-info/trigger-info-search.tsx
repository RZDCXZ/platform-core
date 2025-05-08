"use client";

import { FormInput } from "@repo/ui/forms";

import { useChatTopic } from "@/app/(admin)/dce/chat-topic/use-chat-topic";
import { SearchForm } from "@/components/search-form";

function TriggerInfoSearchBar() {
  const { filterControl, reset, handleSearch } = useChatTopic();

  const triggerColumns = [
    {
      label: "聊天主题标题",
      name: "title_like",
      renderComponent: (
        <FormInput
          className="w-full grow border-0 text-base"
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
