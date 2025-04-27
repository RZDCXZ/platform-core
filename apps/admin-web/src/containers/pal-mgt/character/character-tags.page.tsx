import { ListTagsRequest } from '@haivivi/pal-sdk-ts';
import React from 'react';

import { SearchForm } from 'src/components/antd/search-form';
import { useTagsList } from 'src/features/character';
import { useSearch } from 'src/hook/search';

import { CharacterTagsSearchItem } from './character-tags.search';
import TagsEditTable from './character-tags.table';

type SearchFormProps = {
  onSearch: (values: ListTagsRequest) => void;
  initialValues?: ListTagsRequest;
};

const defaultQuery: ListTagsRequest = { _limit: 10, _offset: 0, _sort: ListTagsRequest.Sort.CREATE_AT_DESC };
const toQuery = (values): ListTagsRequest => {
  return { ...defaultQuery, ...values };
};

const CharacterTagsPage: React.FC = () => {
  const [search, setSearch] = useSearch<ListTagsRequest>();
  const [listTagsState, listTags] = useTagsList(toQuery(search));
  const { _limit: limit = 0, _offset: offset = 0 } = listTagsState.request || {};
  const handleSearch: SearchFormProps['onSearch'] = (values) => {
    setSearch({
      ...search,
      _offset: 0,
      ...values,
    });
  };
  const handleRefresh = () => {
    listTags(listTagsState.request);
  };

  return (
    <>
      <SearchForm
        searchItems={CharacterTagsSearchItem}
        initialValues={search}
        onSearch={handleSearch}
        loading={listTagsState.loading}
      />
      <TagsEditTable
        loading={listTagsState.loading}
        total={listTagsState.total}
        dataSource={listTagsState.result}
        offset={offset}
        limit={limit}
        onChange={handleSearch}
        onRefresh={handleRefresh}
      />
    </>
  );
};

export default CharacterTagsPage;
