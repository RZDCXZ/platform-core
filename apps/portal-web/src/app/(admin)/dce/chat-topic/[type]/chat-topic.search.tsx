"use client";

import { FormInput, FormSelect } from "@repo/ui/forms";

import { SearchForm } from "@/components/search-form";

import { DceChatTopicPage } from "./type";
import { useChatTopic } from "./use-chat-topic";

function ChatTopicSearchBar() {
  const { type, filterControl, reset, handleSearch, tunedLlmOptions } =
    useChatTopic();
  const baseColumns = [
    {
      label: "标题",
      name: "title",
      renderComponent: (
        <FormInput
          className="w-full flex-grow text-base !border-0 focus:!outline-0"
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

  const techColumns = [
    {
      label: "标题",
      name: "title",
      renderComponent: (
        <FormInput
          className="w-full flex-grow text-base !border-0 focus:!outline-0"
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
          className="w-full flex-grow border-0 text-base"
          control={filterControl}
          id="tunedLLMId"
          name="tunedLLMId"
          options={tunedLlmOptions}
          placeholder="预训练大模型"
          showClear
          size="sm"
        />
      ),
    },
  ];
  return (
    <SearchForm
      columns={type === DceChatTopicPage.BASE_INFO ? baseColumns : techColumns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
    />
  );
}

export default ChatTopicSearchBar;
