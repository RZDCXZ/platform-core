"use client";

import { FormInput, FormSelect } from "@repo/ui/forms";

import { SearchForm } from "@/components/search-form";

import { useChatTopic } from "./use-chat-topics";

function ChatTopicSearchBar() {
  const { reset, handleSearch, filterControl, statusOptions } = useChatTopic();

  const searchColumns = [
    {
      label: "聊天主题 ID",
      name: "id",
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="id"
          name="id"
          placeholder="聊天主题 ID"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "标题",
      name: "title_like",
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="title_like"
          name="title_like"
          placeholder="标题"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "上下架状态",
      name: "status",
      renderComponent: (
        <FormSelect
          className="w-full flex-grow border-0 text-base"
          control={filterControl}
          id="status"
          name="status"
          options={statusOptions}
          placeholder="上下架状态"
          showClear
          size="sm"
        />
      ),
    },
  ];

  return (
    <SearchForm
      columns={searchColumns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
    />
  );
}

export default ChatTopicSearchBar;
