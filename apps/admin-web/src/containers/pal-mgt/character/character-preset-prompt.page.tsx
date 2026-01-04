import { ListPresetPromptsRequest } from "@haivivi/pal-sdk-ts";
import React from "react";
import { useNavigate } from "react-router-dom";

import { SearchForm } from "src/components/antd/search-form";
import { useListPresetPrompts } from "src/features/character";
import { useSearch } from "src/hook/search";

import { PresetPromptSearchItem } from "./character-preset-prompt.search";
import PresetPromptTable from "./character-preset-prompt.table";

type SearchFormProps = {
  onSearch: (value: ListPresetPromptsRequest) => void;
  initialValues?: ListPresetPromptsRequest;
};

const defaultQuery: ListPresetPromptsRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListPresetPromptsRequest.Sort.CREATE_AT_DESC,
};
const toQuery = (values): ListPresetPromptsRequest => {
  return {
    ...defaultQuery,
    ...values,
  };
};

const PresetPromptPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useSearch<ListPresetPromptsRequest>();
  const [listPromptState, listPresetPrompts] = useListPresetPrompts(toQuery(search));
  const { _limit: limit = 0, _offset: offset = 0 } = listPromptState.request || {};
  const handleSearch: SearchFormProps["onSearch"] = (values) => {
    setSearch({
      ...search,
      _offset: 0,
      ...values,
    });
  };
  const handleRefresh = () => {
    listPresetPrompts(listPromptState.request);
  };
  const handleAdd = () => {
    navigate("new");
  };

  return (
    <>
      <SearchForm
        searchItems={PresetPromptSearchItem}
        initialValues={search}
        onSearch={handleSearch}
        loading={listPromptState.loading}
      />
      <PresetPromptTable
        loading={listPromptState.loading}
        total={listPromptState.total}
        offset={offset}
        limit={limit}
        dataSource={listPromptState.result}
        onRefresh={handleRefresh}
        onChange={handleSearch}
        add={handleAdd}
        search={search}
      />
    </>
  );
};

export default PresetPromptPage;
