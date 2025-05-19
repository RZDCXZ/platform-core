"use client";

import { FormSelect } from "@repo/ui/forms";

import { FormInput } from "@/components/forms/input";
import { SearchForm } from "@/components/search-form";

import { useChatTopic } from "./use-chat-topics";

function ChatTopicSearchBar() {
  const { reset, handleSearch, statusOptions, filterForm } = useChatTopic();

  const searchColumns = [
    {
      label: "聊天主题 ID",
      name: "id",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          name="id"
          placeholder="聊天主题 ID"
          allowClear
        />
      ),
    },
    {
      label: "标题",
      name: "title_like",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          name="title_like"
          placeholder="标题"
          allowClear
        />
      ),
    },
    {
      label: "上下架状态",
      name: "status",
      renderComponent: (
        <FormSelect
          className="w-full grow border-0 text-base"
          control={filterForm.control}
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
      form={filterForm}
    />
  );
}

export default ChatTopicSearchBar;
