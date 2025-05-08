"use client";

import { FormInput } from "@repo/ui/forms";

import { useChatTopic } from "@/app/(admin)/dce/chat-topic/use-chat-topic";
import { SearchForm } from "@/components/search-form";

function ChatTopicBaseInfoSearchBar() {
  const { filterControl, reset, handleSearch } = useChatTopic();
  const baseColumns = [
    {
      label: "标题",
      name: "title",
      renderComponent: (
        <FormInput
          className="w-full grow !border-0 text-base focus:!outline-0"
          control={filterControl}
          id="title_like"
          name="title_like"
          placeholder="标题"
          showClear
          size="sm"
        />
      ),
    },
  ];

  return (
    <SearchForm
      columns={baseColumns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
    />
  );
}

export default ChatTopicBaseInfoSearchBar;
