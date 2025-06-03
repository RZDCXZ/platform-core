"use client";

import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { FormSelect } from "@/components/forms/select";
import { searchFormSelectClassNames } from "@/components/forms/select/class";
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
          classNames={searchFormInputClassName}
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
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "上下架状态",
      name: "status",
      renderComponent: (
        <FormSelect
          control={filterForm.control}
          id="status"
          name="status"
          options={statusOptions}
          placeholder="上下架状态"
          allowClear
          classNames={searchFormSelectClassNames}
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
