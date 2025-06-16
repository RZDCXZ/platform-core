"use client";

import { useChatTopic } from "@/app/(admin)/dce/chat-topic/use-chat-topic";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { FormSelect } from "@/components/forms/select";
import { searchFormSelectClassNames } from "@/components/forms/select/class";
import { SearchForm } from "@/components/search-form";

function ChatTopicTechInfoSearchBar() {
  const { filterForm, reset, handleSearch, tunedLlmOptions } = useChatTopic();
  const safeTunedLlmOptions = tunedLlmOptions ?? [];
  const techColumns = [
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
    {
      label: "预训练大模型",
      name: "tunedLLMId",
      renderComponent: (
        <FormSelect
          control={filterForm.control}
          id="tunedLLMId"
          name="tunedLLMId"
          options={safeTunedLlmOptions}
          placeholder="请选择"
          allowClear
          classNames={searchFormSelectClassNames}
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

export default ChatTopicTechInfoSearchBar;
