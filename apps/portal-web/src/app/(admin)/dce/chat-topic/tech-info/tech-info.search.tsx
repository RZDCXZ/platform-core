"use client";

import { FormSelect } from "@repo/ui/forms";

import { useChatTopic } from "@/app/(admin)/dce/chat-topic/use-chat-topic";
import { FormInput } from "@/components/forms/input";
import { SearchForm } from "@/components/search-form";

function ChatTopicTechInfoSearchBar() {
  const { filterForm, reset, handleSearch, tunedLlmOptions } = useChatTopic();
  const safeTunedLlmOptions = tunedLlmOptions ?? [];
  const techColumns = [
    {
      label: "标题",
      name: "title_like",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="title_like"
          name="title_like"
          placeholder="标题"
          allowClear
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
          options={safeTunedLlmOptions}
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

export default ChatTopicTechInfoSearchBar;
