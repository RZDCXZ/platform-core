"use client";

import { useChatTopic } from "@/app/(admin)/dce/chat-topic/use-chat-topic";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

function ChatTopicBaseInfoSearchBar() {
  const { filterForm, reset, handleSearch } = useChatTopic();
  const baseColumns = [
    {
      label: "聊天主题标题",
      name: "title_like",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="title_like"
          name="title_like"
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
      onReset={reset}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}

export default ChatTopicBaseInfoSearchBar;
