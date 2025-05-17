"use client";

import { FormInput, FormSelect } from "@repo/ui/forms";

import { useChatTopic } from "@/app/(admin)/dce/chat-topic/use-chat-topic";
import { SearchForm } from "@/components/search-form";

function ChatTopicTechInfoSearchBar() {
  const { filterControl, reset, handleSearch, tunedLlmOptions } =
    useChatTopic();
  const safeTunedLlmOptions = tunedLlmOptions ?? [];
  const techColumns = [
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
    {
      label: "预训练大模型",
      name: "tunedLLMId",
      renderComponent: (
        <FormSelect
          className="w-full grow border-0 text-base"
          control={filterControl}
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
    />
  );
}

export default ChatTopicTechInfoSearchBar;
